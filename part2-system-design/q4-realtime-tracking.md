# Q4: Real-time Live Tracking Architecture

## Protocol Decision

| Protocol  | Use Case          | Browser Support  | Overhead |
| --------- | ----------------- | ---------------- | -------- |
| WebSocket | Server ↔ Browser  | ✅ Native        | ต่ำ      |
| gRPC      | Service ↔ Service | ❌ ต้องการ Proxy | ต่ำมาก   |
| MQTT      | Mobile / IoT      | ❌               | ต่ำสุด   |

**ใช้ 2 Protocol ร่วมกัน:**

- Rider App → Server: MQTT (แบตทน, bandwidth ต่ำ)
- Server → Customer Browser: WebSocket (รองรับ Browser native)

## Storage Strategy

Rider ส่งพิกัดทุก 2 วิ × 2,000 Rider = 1,000 writes/วินาที

### Architecture

[Rider App]
↓ MQTT
[Message Broker: Redis Pub/Sub / Kafka]
↓ ↓
[Redis In-memory] [TimescaleDB]
ตำแหน่งล่าสุด ประวัติเส้นทาง
TTL 5 นาที Time-series
↓
[WebSocket Server]
↓
[Customer Browser]

**เหตุผลที่เลือก Redis:**

- In-memory → Read/Write < 1ms
- ไม่เขียน Disk ทุกครั้ง → ลด I/O มหาศาล
- TTL อัตโนมัติ → ไม่สะสมข้อมูลเก่า
