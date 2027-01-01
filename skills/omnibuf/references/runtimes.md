# OmniBuf Runtimes, Codegen & Tooling Reference

Exact install commands, `buf.gen.yaml` plugins, and primary API entrypoints across all 21 runtimes, SQL extensions, and inspection tools.

## Core Language Runtimes (16)

### Go (`https://omnibuf.com/go`)

- **Repo:** `https://github.com/omnibuf/omnibuf-go`
- **Install:** `go get github.com/omnibuf/omnibuf-go` (zero deps). Protobuf bridge: `go get github.com/omnibuf/omnibuf-go/omnibufproto`.
- **Codegen plugin:** `go install github.com/omnibuf/omnibuf-go/cmd/protoc-gen-omnibuf-go@latest` (`protoc-gen-omnibuf-go` alongside `protoc-gen-go` in `buf.gen.yaml`).
- **APIs:**
  - Native struct tags (`omnibuf:"1,name=peer_id,wire=fixed32,omitempty"`): `omnibuf.Marshal`, `omnibuf.Unmarshal`, `omnibuf.MarshalOptions{SelfDescribing: true}`.
  - Protobuf bridge: `omnibufproto.Marshal`, `omnibufproto.Unmarshal`.
  - Generated: `msg.MarshalOmniBufAppend(buf[:0])`, `out.UnmarshalOmniBuf(pkt, zeroCopy)`, `pb.Opaque<Msg>` (`Unmarshal`, `Get*`, `Set*`, `MarshalAppend`).
  - Blind decode: `omnibuf.DecodeBlind(pkt)`.
  - RPC: `omnibufgrpc` (gRPC), `omnibufconnect` (ConnectRPC v2).

### TypeScript / JS (`https://omnibuf.com/es`)

- **Repo:** `https://github.com/omnibuf/omnibuf-es`
- **Install:** `pnpm add @omnibuf/core` (optional runtime helpers: `@omnibuf/web`, `@omnibuf/node`).
- **Codegen plugin:** `pnpm add -D @omnibuf/protoc-gen-omnibuf-es` (`local: protoc-gen-omnibuf-es`, `opt: target=ts`).
- **APIs:**
  - Native schema: `defineMessage`, `create`, `toBinary`, `fromBinary` (array types use `'uint32[]'`, nested messages use `'submsg'`, field numbers `1..536,870,911`).
  - Protobuf bridge: pass `protobuf-es` `*Schema` objects straight to `create`, `toBinary`, `fromBinary`.
  - Generated: `<Msg>Schema`, `new Opaque<Msg>(pkt)` (`get*`, `set*`, `marshal()`).
  - Blind decode: `toBinary(schema, msg, { selfDescribing: true })`, `decodeBlind(pkt)`.

### Rust (`https://omnibuf.com/rs`)

- **Repo:** `https://github.com/omnibuf/omnibuf-rs`
- **Install:** `cargo add omnibuf` (supports `default-features = false` for `no_std`, plus `derive`, `buffa`, `prost` features).
- **Codegen plugin:** `cargo install protoc-gen-omnibuf-rs` (`local: protoc-gen-omnibuf-rs`, `strategy: all`).
- **APIs:**
  - Native derive: `#[derive(OmniBuf)]` with `#[omnibuf(id = 1, name = "...", wire = "sint")]`, `Message::encode_omnibuf`, `Message::from_omnibuf`.
  - Protobuf bridges: `omnibuf::buffa_codec::{encode_buffa, encode_buffa_reflect, decode_buffa}` and `omnibuf::prost_codec::{encode_prost, decode_prost}` (or co-derive `OmniBuf` via `buffa_build` / `prost_build`).
  - Generated: `Opaque<Msg>::try_new(&pkt)`, `get_*`, `set_*`, `try_marshal()`.
  - Blind decode: `EncodeOptions::self_describing()`, `decode_blind(&pkt)`, `decode_blind_json(&pkt)`.

### Python (`https://omnibuf.com/py`)

- **Repo:** `https://github.com/omnibuf/omnibuf-py`
- **Install:** `uv add omnibuf` (prebuilt Rust-backed wheels; add `protobuf-py protobuf-py-ext` for Protobuf interop).
- **Codegen plugin:** `protoc-gen-omnibuf-py` (run with `protoc-gen-py` in `buf.gen.yaml`).
- **APIs:**
  - Native dataclasses: `@omnibuf_message("Name")`, `omnibuf_field(...)`, typed aliases (`Uint32`, `Sint32`, `Float32`).
  - Protobuf bridge: pass `protobuf-py` message instances directly to `omnibuf` encode/decode helpers.
  - Generated: `Opaque<Msg>(pkt)` (`opaque_*()`, `get_*()`, setters, `marshal()`).

### C++20 (`https://omnibuf.com/cpp`)

- **Repo:** `https://github.com/omnibuf/omnibuf-cpp`
- **Install:** Header-only `#include "omnibuf/omnibuf.hpp"` (zero external dependencies; standard C++20 headers only).
- **Codegen plugin:** `cmake --build build --target protoc-gen-omnibuf-cpp` (`local: ./build/protoc-gen-omnibuf-cpp`).
- **APIs:**
  - Compile-time structs: specialize `omnibuf::StructTraits<T>` with `omnibuf::field<ID, &T::member>("name")`; call `omnibuf::marshal(val)`.
  - Descriptor sets: `omnibuf::DescriptorPool::load_file_descriptor_set`, `omnibuf::proto::from_binary`, `omnibuf::marshal_dynamic`.
  - Generated: `msg.marshal_omnibuf()`, `Opaque<Msg> view(pkt)` (`get_*_view()`, `set_*`, `marshal()`).
  - Blind decode: `omnibuf::marshal(val, {.self_describing = true})`, `omnibuf::decode_blind_json(pkt)`.
  - Errors return `omnibuf::Status` / `omnibuf::Result<T>` (no exceptions). RPC: `<omnibuf/grpc.hpp>`.

### C99 / Nano (`https://omnibuf.com/nano`)

- **Repo:** `https://github.com/omnibuf/omnibuf-nano`
- **Install:** `brew install omnibuf/tap/protoc-gen-omnibuf-nano`, `mise use -g github:omnibuf/omnibuf-nano`, or `go install github.com/omnibuf/omnibuf-nano/cmd/protoc-gen-omnibuf-nano@latest`.
- **Codegen plugin:** `protoc-gen-omnibuf-nano` (generates zero-heap static-bounds C99 codecs using `omnibuf/nano/v1/options.proto` or sidecar `.options` files for `max_size` / `max_count`).
- **Target:** Freestanding C99 microcontrollers and firmware (`-ffreestanding -std=c99`), streaming callbacks for UART/DMA buffers.

### Java (`https://omnibuf.com/java`)

- **Repo:** `https://github.com/omnibuf/omnibuf-java`
- **Install:** Maven Central `com.omnibuf:omnibuf-java` (Java 21+).
- **Codegen plugin:** `protoc-gen-omnibuf-java` (alongside `protoc_builtin: java` in `buf.gen.yaml`).
- **APIs:**
  - Native records/POJOs: `@OmniBufMessage`, `@OmniBufField`, `WireKind`, `OmniBufMapper`.
  - Protobuf bridge: `OmniBufProtobuf.marshal(protoMsg)`, `OmniBufProtobuf.unmarshal(pkt, DefaultInstance)`.
  - RPC modules: `com.omnibuf.grpc`, `com.omnibuf.connect`.

### Kotlin Multiplatform (`https://omnibuf.com/kt`)

- **Repo:** `https://github.com/omnibuf/omnibuf-kt`
- **Install:** Maven Central `com.omnibuf:omnibuf-kt:0.1.0` (core KMP), `com.omnibuf:omnibuf-kt-serialization:0.1.0` (`kotlinx.serialization` KMP), `com.omnibuf:omnibuf-kt-protobuf:0.1.0` (JVM/Android), and `com.omnibuf:omnibuf-kt-grpc:0.1.0` (JVM/Android).
- **Codegen plugin:** `protoc-gen-omnibuf-kt` from `https://github.com/omnibuf/omnibuf-kt/releases/latest` (emits pure `commonMain` Kotlin models and lazy `Opaque<Msg>` views for proto2, proto3, and Editions 2023/2024/2026).
- **APIs:**
  - Native `kotlinx.serialization`: `@Serializable`, `@OmniBufMessage`, `@OmniBufField(id, wire, name)`, `OmniBuf.encodeToByteArray`, `OmniBuf.decodeFromByteArray`, `OmniBuf.SelfDescribing`.
  - Protobuf bridge: `OmniBufProtobuf.marshal(protoMsg)`, `OmniBufProtobuf.unmarshal(pkt, DefaultInstance)`.
  - Blind decode: `DecodeBlind.decodeBlind(pkt)`, `DecodeBlind.decodeBlindJson(pkt)`.
  - RPC: `OmniBufMarshaller` (gRPC), `OmniBufConnectCodec` (Connect).

### C# / .NET (`https://omnibuf.com/cs`)

- **Repo:** `https://github.com/omnibuf/omnibuf-cs`
- **Install:** `dotnet add package OmniBuf`.
- **Codegen plugin:** `protoc-gen-omnibuf-cs` (alongside `protoc_builtin: csharp` in `buf.gen.yaml`).
- **APIs:**
  - Native records/classes: `[OmniBufMessage]`, `[OmniBufField]`.
  - Protobuf bridge: `OmniBufProtobuf.Marshal(msg)`, `OmniBufProtobuf.Unmarshal<T>(pkt)`.
  - Generated: `msg.MarshalOmniBuf()`, `new Opaque<Msg>(pkt)` over `ReadOnlySpan<byte>`.

### Swift (`https://omnibuf.com/swift`)

- **Repo:** `https://github.com/omnibuf/omnibuf-swift`
- **Install:** SwiftPM package `https://github.com/omnibuf/omnibuf-swift.git`.
- **Codegen plugin:** `swift build -c release --product protoc-gen-omnibuf-swift` (`local: protoc-gen-omnibuf-swift`).
- **APIs:**
  - Native structs: `OmniBufStruct` with key paths.
  - Protobuf bridge (`import OmniBufProtobuf`): `OmniBufProtobuf.encode(protoMsg)`, `OmniBufProtobuf.decode(from: pkt)`.

### Dart (`https://omnibuf.com/dart`)

- **Repo:** `https://github.com/omnibuf/omnibuf-dart`
- **Install:** `dart pub add omnibuf`.
- **Codegen plugin:** `protoc-gen-omnibuf-dart`.
- **APIs:**
  - Declarative schema: `OmniBufSchema`.
  - Protobuf bridge: `ProtobufOmniBufCodec.encode(protoMsg)`, `ProtobufOmniBufCodec.decode(pkt, Msg.create)`.
  - Generated: `msg.encode()`, `Opaque<Msg>(pkt)`.

### PHP (`https://omnibuf.com/php`)

- **Repo:** `https://github.com/omnibuf/omnibuf-php`
- **Install:** `composer require omnibuf/omnibuf` (optional native extension via `scripts/install-ext.sh`).
- **Codegen plugin:** `vendor/bin/protoc-gen-omnibuf-php`.
- **APIs:**
  - PHP 8 attributes: `#[OmniBufMessage]`, `#[OmniBufField]`.
  - Protobuf bridge: `OmniBuf::marshal($protoMsg, deterministic: true)`.
  - Generated: `new Opaque<Msg>($bytes)`.

### Elixir (`https://omnibuf.com/elixir`)

- **Repo:** `https://github.com/omnibuf/omnibuf-elixir`
- **Install:** Hex dependency `{:omnibuf, "~> ..."}` (optional Rustler NIF via `OMNIBUF_BUILD_NATIVE=1 mix deps.compile omnibuf`).
- **Codegen plugin:** `protoc-gen-omnibuf-elixir` (`mix escript.build && buf generate`).
- **APIs:**
  - Compile-time DSL: `use OmniBuf.Schema, name: "..."` with `field N, :name, :type`.
  - Protobuf bridge: `OmniBuf.encode_proto(pb_struct)`, `OmniBuf.decode_proto(wire, Module)`.

### Ruby (`https://omnibuf.com/rb`)

- **Repo:** `https://github.com/omnibuf/omnibuf-rb`
- **Install:** `gem install omnibuf` or `bundle add omnibuf` (prebuilt Rust native SIMD gems for Linux/macOS; fallback pure Ruby via `OMNIBUF_PURE_RUBY=1` or `OmniBuf.with_pure_ruby`).
- **APIs:**
  - Declarative DSL: `include OmniBuf::Message`, `message_name`, `to_omnibuf(deterministic: true)`.
  - Protobuf bridge: `google-protobuf` message support, `Opaque` views, and blind decode.

### Zig (`https://omnibuf.com/zig`)

- **Repo:** `https://github.com/omnibuf/omnibuf-zig`
- **Install:** `zig fetch --save https://github.com/omnibuf/omnibuf-zig/releases/latest/download/omnibuf-zig.tar.gz` (zero dependencies, `@Vector` SIMD kernels).
- **APIs:**
  - Comptime structs: `pub const omnibuf_fields = .{ .field = .{ .id = 1 }, ... };`, `omnibuf.marshalBuf(&buf, event)`, `omnibuf.FixedBufferEncoder`.
  - Zero-copy `Opaque` views and blind decode.

### Blood (`https://omnibuf.com/blood`)

- **Repo:** `https://github.com/omnibuf/omnibuf-blood`
- **Install:** `blood pkg add --name=omnibuf --tag=<tag> https://github.com/omnibuf/omnibuf-blood.git` (pure safe Blood, zero deps, zero FFI, `caps: []`).
- **APIs:** Reusable single-pass `omnibuf.Encoder`, borrowed-slice `omnibuf.Decoder`, explicit `DecodeOptions` budgets, `Opaque` wire splicing, and blind decode.

## Game Engine Runtimes (5)

| Engine        | Docs / Repo                                                   | Install                                                                                                            | Highlights                                                                                                |
| ------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- |
| **Unity**     | `https://omnibuf.com/unity` (`omnibuf/omnibuf-unity`)         | UPM git URL `https://github.com/omnibuf/omnibuf-unity.git#upm` (or NuGet `OmniBuf.Unity.Core` + `SourceGenerator`) | IL2CPP-safe `netstandard2.1`, Roslyn `[OmniBufMessage(GenerateOpaque = true)]`, Unity math types          |
| **Godot**     | `https://omnibuf.com/godot` (`omnibuf/omnibuf-godot`)         | Release zip (`addons/omnibuf`) from `omnibuf-godot/releases/latest`                                                | C++20 SIMD GDExtension (`OmniBufNative`) + pure GDScript (`OmniBufEncoder`), `.obuf` resources            |
| **Luau/Lua**  | `https://omnibuf.com/luau` (`omnibuf/omnibuf-luau`)           | `pesde add omnibuf/omnibuf` (Roblox/Lune) or `luarocks install omnibuf` (Lua 5.4 for Love2D/Defold)                | Strict `--!native` Luau `buffer` runtime, `OmniBuf.roblox` math codecs, `OmniBuf.newOpaque`               |
| **GameMaker** | `https://omnibuf.com/gamemaker` (`omnibuf/omnibuf-gamemaker`) | Import `omnibuf-gamemaker.yymps` from `omnibuf-gamemaker/releases/latest`                                          | Pure GML (`omnibuf_encode_struct` / `omnibuf_decode_struct`) + C99 SIMD native FFI + `OmniBufOpaque`      |
| **Unreal**    | `https://omnibuf.com/unreal` (`omnibuf/omnibuf-unreal`)       | Unzip `OmniBuf-UE5.zip` or submodule into `Plugins/OmniBuf`                                                        | UE5 C++20 plugin, `FString`/`FTransform`/`TArray`/`TMap` adapters, `SaveGame` (auto Field #0), Blueprints |

## Inspection & Developer Tooling

- **CLI (`https://omnibuf.com/tooling/cli`, `omnibuf/omnibuf-cli`):** Schema-less JSON decode, built-in `jq` queries, JSON-to-`.obuf` encoding, and `FileDescriptorSet` schema mode.
- **Editor Plugins (`https://omnibuf.com/tooling/editors`):** VS Code (`code --install-extension omnibuf.omnibuf-vscode`), JetBrains IDEs (prebuilt plugin zip at `https://github.com/omnibuf/omnibuf-jetbrains/releases/latest` for IntelliJ IDEA, GoLand, RustRover, Rider, PyCharm, WebStorm, CLion, Android Studio), and Neovim/Vim (`omnibuf/omnibuf-vim`) open `.obuf` files as editable JSON + split hex view using the `omnibuf` CLI.
- **SQL Database Extensions (`https://omnibuf.com/sqlite`, `https://omnibuf.com/duckdb`, `https://omnibuf.com/postgres`):** Shared SQL contract (`omnibuf_valid`, `omnibuf_to_json`, `omnibuf_from_json`, `omnibuf_get_*`, `omnibuf_wire_type`, `omnibuf_splice_*`, `omnibuf_schema`) across SQLite (`brew install omnibuf/tap/omnibuf-sqlite`, `sqlpkg install omnibuf/omnibuf-sqlite`, or `omnibuf/omnibuf-sqlite` releases), DuckDB (prebuilt `omnibuf-<platform>.duckdb_extension` at `omnibuf/omnibuf-duckdb/releases/latest`, plus `read_omnibuf` and `omnibuf_get_array_*`), and PostgreSQL 15-19 (prebuilt tarballs at `omnibuf/omnibuf-postgres/releases/latest` or `cargo pgrx install`, native `omnibuf` varlena type, `jsonb`/`bytea` casts, `->`/`->>`/`#>>` operators, and `omnibuf_each`).
- **Browser DevTools (`https://omnibuf.com/tooling/devtools`, `omnibuf/omnibuf-devtools`):** Chrome, Chromium, and Firefox DevTools panel for unary, ConnectRPC, and gRPC-Web OmniBuf traffic.
- **Traffic Inspection (`https://omnibuf.com/tooling/traffic`):** Wireshark/tshark/termshark Lua dissectors (`omnibuf/omnibuf-wireshark`) and mitmproxy addon (`mitmproxy -s omnibuf_mitmproxy.py` or `uv pip install mitmproxy-omnibuf`).
