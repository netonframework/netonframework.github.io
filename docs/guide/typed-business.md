# Payment delivery with typed contracts

In this 1.2.0 preview, an IM provider has already acknowledged a payment notification. We need to store its message ID and update two independent projections. If the caller times out, query delivery status before considering another send.

Enable KSP as described in [Application entry](./application-entry.md) and apply Kotlin serialization. The excerpts below omit imports and resource setup. The [runnable contract](https://github.com/neton-application/neton-application/tree/c5643b1abaaab6c3f78aa37b4a75cbd033e28ac5/tests/typed) includes the API module, SQL setup and failure assertions.

## Choose the boundary

Call local Logic directly. Use a controller for incoming HTTP, a service with an explicit MessageDispatcher and @Handler for Net messages, and the [domain event bus](./events.md) for module notifications. Use Durable subscriptions for independently retried database projections.

## Query a logical service

```kotlin
class Payment(private val http: ServiceEndpoint) {
    suspend fun lookup(kind: String, id: Int): String? =
        http.get("/lookup/${ServiceEndpoint.segment(kind)}", listOf("id" to id.toString()))
    suspend fun status(event: Delivered): List<DeliveryStatus> = http.post("/status", event)
}

// Inside Neton.run
serviceClients {
    bind(Payment(service("payment", "https://payment.internal")))
}
```

Define the logical service once to share connections, concurrency limits and shutdown. DNS is the default. Static addresses or a Consul-backed address source can change routing without changing Payment. Supply trusted origins, address policies and identities at deployment. Nullable results map 404 to null. Preserve other HTTP failures, timeouts and decoding errors. GET defaults to one attempt and can retry within a budget. POST runs once.

## Pin one validated policy per operation

```kotlin
@Config("delivery") @Serializable
data class DeliveryPolicy(val retentionSeconds: Long)

@Config("window") @Serializable
data class Window(val acceptSeconds: Long)

// Inside Neton.run
configs(DeliveryPolicySpec, WindowSpec) {
    val accept = it.get<Window>().acceptSeconds
    val retain = it.get<DeliveryPolicy>().retentionSeconds
    require(accept in 1L..retain && retain <= 2592000L)
}
```

KSP generates specs for immutable scalar properties. Local loading reads delivery.conf and window.conf. To follow external releases, add `externalConfig(source, setOf("delivery.conf", "window.conf"), 100, 100) {}` in the same launch block. These intervals are for tests. An invalid initial release blocks startup. Later invalid releases leave the last valid snapshot intact. Cold changes wait for restart.

Inject `ConfigRef<DeliveryPolicy>` into Logic for a single current value. Capture `val pinned = registry.snapshot()` from ConfigRegistry once for a joint decision. Separate current calls may span two releases.

## Commit the fact and route it

```kotlin
@Event("payment.delivered", 1) @Serializable
data class Delivered(val kind: String, val id: Long, val messageId: String)

val targets = listOf(
    OutboxFanOutTarget("history.record", "history"),
    OutboxFanOutTarget("history.count", "history")
)
val events = DurableEvents(db, scope, writer, EventRoute(DeliveredEvent, targets,
    pinned.get<Window>().acceptSeconds, pinned.get<DeliveryPolicy>().retentionSeconds))

db.transaction(events) {
    // Update the notification conditionally on this DbContext and check the row count.
    events.publish(receipt.kind + "-" + receipt.id, receipt)
}
```

Install the PostgreSQL Durable schema and provision the writer and trusted scope first. KSP generates DeliveredEvent. This example assumes one delivery fact per kind and ID. Include a persisted sequence if multiple deliveries are valid. Let errors roll back both writes. The operation ID is provisional until commit. Check business state on retry because publication cannot deduplicate arbitrary SQL.

## Give each projection a stable identity

```kotlin
@Event("payment.delivery.checked", 1) @Serializable
data class DeliveryChecked(val id: Long)

@EventHandler("history.record")
class DeliveryHistory(private val store: HistoryStore) {
    suspend fun record(db: DbContext, event: Delivered) = store.insert(db, event)
    suspend fun checked(db: DbContext, event: DeliveryChecked) {
        db.execute("INSERT INTO delivery_checks VALUES (:id)", mapOf("id" to event.id))
    }
}
```

Use a separate history.count class for Delivered alone. Route checks only to history.record with `EventRoute(DeliveryCheckedEvent, targets.take(1))`. Keep the original target ID and subscription version when moving a method-level subscription to its own class. Dispatch uses the target, event name and schema version. Method names can change. Public and internal handlers must suspend and return Unit. Keep helpers private.

Create `val handlers = EventHandlers(scope, "history")` and call `bind(EventHandlers::class, handlers)` during launch. Generated initializers inject dependencies and register method references. After initialization, freeze registration with `handlers.transport(OutboxEventReceiver(targetDb))`. Authenticate and authorize remote ingress separately. Run `OutboxDispatcher(db, writer, transport, concurrency = 2).run()` in an owned coroutine. Cancel and join it at shutdown.

## Recovery and limits

- If counting fails, roll back its Inbox transaction and retry independently. Replaying committed history reuses its receipt. External effects still need provider idempotency or explicit compensation.
- Investigate payload conflicts and unknown versions. Retries reuse the original targets and deadlines. Plan a separate backfill for new targets.
- One destination subscription consumes one identity. Fan-out accepts 2–16 targets. By default an empty database can admit 2,048 two-target events before all 4,096 permanent slots are used. Compacting acknowledged, expired payloads restores active capacity only. Standalone EVENT stores can explicitly install V084 after V079 under a fenced writer. The retention loop reclaims slots only for complete, confirmed, expired groups. Keys and receipts remain permanent. Use a sealed offline snapshot for migration. Size the hot set and historical storage separately.

With V084, inspect `SELECT * FROM nd_event_capacity`. The occupied and available counts must total 4,096. For manual maintenance call `compactAcknowledged(64)` then `retireAcknowledged(32)`. The second limit counts groups and the return value counts slots. Recovery audit references can pin a group.

The fixture uses real HTTP and two PostgreSQL databases with static discovery, in-memory configuration, simulated IM acknowledgements and in-process transport.
