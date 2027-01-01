import type { TypeMappingRow } from '../components/TypeMappingTable.astro';
import type { LanguageKey } from './languages';

export interface LanguageTypeMapping {
  title: string;
  nativeLabel: string;
  rows: TypeMappingRow[];
  noteHtml: string;
}

export const defaultTypeMappings: Record<LanguageKey, LanguageTypeMapping> = {
  go: {
    title: 'Go type defaults',
    nativeLabel: 'Go type',
    rows: [
      { nativeType: 'uint8, uint16, uint32', protoType: 'uint32' },
      { nativeType: 'uint64', protoType: 'uint64' },
      { nativeType: 'int8, int16, int32', protoType: 'sint32' },
      { nativeType: 'int64', protoType: 'sint64' },
      { nativeType: 'bool', protoType: 'bool' },
      { nativeType: 'float32 / float64', protoType: 'float / double' },
      { nativeType: 'string', protoType: 'string' },
      { nativeType: '[]byte', protoType: 'bytes' },
      { nativeType: 'struct, *struct', protoType: 'message' },
      { nativeType: '[]T', protoType: 'repeated T' },
      { nativeType: 'map[K]V', protoType: 'map<K, V>' },
    ],
    noteHtml:
      '<code>int</code> and <code>uint</code> encode as 32-bit on 32-bit builds and 64-bit on 64-bit builds. Add <code>wire=</code> to change the encoding (<code>fixed32</code>, <code>fixed64</code>, <code>sint</code>, <code>uint</code>, <code>string</code>, or <code>bytes</code>). On signed integers, <code>wire=fixed32</code> and <code>wire=fixed64</code> write <code>sfixed32</code> and <code>sfixed64</code>. Pointer fields like <code>*int32</code> or <code>*string</code> encode like the base type, and <code>nil</code> pointers are omitted.',
  },
  rs: {
    title: 'Rust type defaults',
    nativeLabel: 'Rust type',
    rows: [
      { nativeType: 'u8, u16, u32', protoType: 'uint32' },
      { nativeType: 'u64, usize', protoType: 'uint64' },
      { nativeType: 'i8, i16, i32', protoType: 'sint32' },
      { nativeType: 'i64, isize', protoType: 'sint64' },
      { nativeType: 'bool', protoType: 'bool' },
      { nativeType: 'f32 / f64', protoType: 'float / double' },
      { nativeType: 'String', protoType: 'string' },
      { nativeType: 'Vec<u8>', protoType: 'bytes' },
      { nativeType: 'Struct, Box<T>, MessageField<T>', protoType: 'message' },
      { nativeType: 'Vec<T>', protoType: 'repeated T' },
      { nativeType: 'HashMap<K, V>, BTreeMap<K, V>', protoType: 'map<K, V>' },
      { nativeType: 'EnumValue<E>', protoType: 'enum' },
    ],
    noteHtml:
      'Use <code>wire = &quot;fixed32&quot;</code>, <code>&quot;fixed64&quot;</code>, <code>&quot;sfixed32&quot;</code>, or <code>&quot;sfixed64&quot;</code> to switch an integer field to fixed width (narrowing a 64-bit field to 32-bit is rejected at compile time). Map fields accept <code>key_wire</code> and <code>val_wire</code>. <code>Option&lt;T&gt;</code> omits <code>None</code> and encodes <code>Some(v)</code> as <code>T</code>.',
  },
  py: {
    title: 'Python type hint defaults',
    nativeLabel: 'Python type',
    rows: [
      { nativeType: 'int', protoType: 'sint64' },
      { nativeType: 'bool', protoType: 'bool' },
      { nativeType: 'float', protoType: 'double' },
      { nativeType: 'str', protoType: 'string' },
      { nativeType: 'bytes, bytearray', protoType: 'bytes' },
      { nativeType: 'enum.Enum', protoType: 'enum' },
      { nativeType: '@dataclass', protoType: 'message' },
      { nativeType: 'list[T]', protoType: 'repeated T' },
      { nativeType: 'dict[K, V]', protoType: 'map<K, V>' },
    ],
    noteHtml:
      'Python <code>int</code> defaults to signed <code>sint64</code> and <code>float</code> defaults to 64-bit <code>double</code>. Pin a narrower or unsigned type with the <code>Annotated</code> aliases (<code>Uint32</code>, <code>Uint64</code>, <code>Sint32</code>, <code>Fixed32</code>, <code>Sfixed32</code>, <code>Fixed64</code>, <code>Sfixed64</code>, <code>Float32</code>) or pass <code>wire=</code>, <code>elem_wire=</code>, <code>key_wire=</code>, or <code>val_wire=</code> to <code>omnibuf_field</code>. Fields typed <code>T | None</code> are skipped when <code>None</code>.',
  },
  cpp: {
    title: 'C++20 type defaults',
    nativeLabel: 'C++20 type',
    rows: [
      { nativeType: 'uint8_t .. uint32_t / uint64_t', protoType: 'uint32 / uint64' },
      { nativeType: 'int8_t .. int32_t / int64_t', protoType: 'sint32 / sint64' },
      { nativeType: 'enum / enum class', protoType: 'enum' },
      { nativeType: 'bool', protoType: 'bool' },
      { nativeType: 'float / double', protoType: 'float / double' },
      { nativeType: 'std::string, std::string_view', protoType: 'string' },
      { nativeType: 'std::vector<uint8_t>, std::span', protoType: 'bytes' },
      { nativeType: 'Registered struct', protoType: 'message' },
      { nativeType: 'std::vector<T>', protoType: 'repeated T' },
      { nativeType: 'std::map, std::unordered_map', protoType: 'map<K, V>' },
    ],
    noteHtml:
      'Pass a <code>WireOverride</code> as the third template argument to <code>omnibuf::field</code> (<code>Uint</code>, <code>Sint</code>, <code>Fixed32</code>, <code>Fixed64</code>, <code>Sfixed32</code>, or <code>Sfixed64</code>), plus a fourth argument for map keys. On signed integers, <code>Fixed32</code> and <code>Fixed64</code> write <code>sfixed32</code> and <code>sfixed64</code>. <code>std::optional&lt;T&gt;</code>, <code>std::unique_ptr&lt;T&gt;</code>, and <code>omnibuf::Box&lt;T&gt;</code> encode as <code>T</code> when set and are omitted when empty.',
  },
  nano: {
    title: 'C99 Nano generated struct mapping',
    nativeLabel: 'Generated C99 type',
    rows: [
      { nativeType: 'uint32_t / uint64_t', protoType: 'uint32, fixed32 / uint64, fixed64' },
      {
        nativeType: 'int32_t / int64_t',
        protoType: 'int32, sint32, sfixed32 / int64, sint64, sfixed64',
      },
      { nativeType: 'bool', protoType: 'bool' },
      { nativeType: 'float / double', protoType: 'float / double' },
      { nativeType: 'typedef enum { ... }', protoType: 'enum' },
      { nativeType: 'char field[MAX_SIZE]', protoType: 'string (null-terminated)' },
      {
        nativeType: 'OB_BYTES_ARRAY_T(MAX_SIZE)',
        protoType: 'bytes (or uint8_t[MAX_SIZE] with fixed_length)',
      },
      { nativeType: 'bool has_x; SubMsg x;', protoType: 'message (embedded value)' },
      { nativeType: 'uint16_t x_count; T x[MAX_COUNT];', protoType: 'repeated T' },
      { nativeType: 'uint16_t which_x; union { ... } x;', protoType: 'oneof' },
      { nativeType: 'uint16_t x_count; Entry x[MAX_COUNT];', protoType: 'map<K, V>' },
    ],
    noteHtml:
      'Every <code>string</code>, <code>bytes</code>, <code>repeated</code>, and <code>map</code> field requires static bounds via <code>omnibuf.nano.v1</code> proto options or a sidecar <code>.options</code> file. Unbounded fields fail at codegen time so RAM usage stays fixed at compile time.',
  },
  java: {
    title: 'Java type defaults',
    nativeLabel: 'Java type',
    rows: [
      { nativeType: 'int, Integer', protoType: 'uint32' },
      { nativeType: 'long, Long', protoType: 'uint64' },
      { nativeType: 'boolean, Boolean', protoType: 'bool' },
      { nativeType: 'float, Float / double, Double', protoType: 'float / double' },
      { nativeType: 'String', protoType: 'string' },
      { nativeType: 'byte[]', protoType: 'bytes' },
      { nativeType: 'Enum', protoType: 'enum' },
      { nativeType: 'record, class', protoType: 'message' },
      { nativeType: 'int[], long[], List<E>', protoType: 'repeated E' },
      { nativeType: 'Map<K, V>', protoType: 'map<K, V>' },
    ],
    noteHtml:
      'Java does not have unsigned integer primitives, which is annoying here: <code>int</code>, <code>long</code>, <code>int[]</code>, and <code>long[]</code> default to unsigned <code>uint32</code> and <code>uint64</code>. Put <code>wire = WireKind.SINT</code> (or <code>SFIXED32</code> / <code>SFIXED64</code>) on anything that can go negative, and use <code>keyWire</code> / <code>valueWire</code> for map overrides.',
  },
  kt: {
    title: 'Kotlin type defaults',
    nativeLabel: 'Kotlin type',
    rows: [
      { nativeType: 'UByte, UShort, UInt', protoType: 'uint32' },
      { nativeType: 'ULong', protoType: 'uint64' },
      { nativeType: 'Byte, Short, Int', protoType: 'sint32' },
      { nativeType: 'Long', protoType: 'sint64' },
      { nativeType: 'Boolean', protoType: 'bool' },
      { nativeType: 'Float / Double', protoType: 'float / double' },
      { nativeType: 'String / ByteArray', protoType: 'string / bytes' },
      { nativeType: 'enum class', protoType: 'enum' },
      { nativeType: '@Serializable data class', protoType: 'message' },
      { nativeType: 'List<T>, IntArray, LongArray', protoType: 'repeated T' },
      { nativeType: 'Map<K, V>', protoType: 'map<K, V>' },
    ],
    noteHtml:
      'Kotlin unsigned primitives (<code>UInt</code>, <code>ULong</code>) map straight to <code>WireUint</code>, while signed <code>Int</code> and <code>Long</code> default to ZigZag <code>WireSint</code>. Add <code>wire = WireKind.FIXED32</code>, <code>FIXED64</code>, <code>SFIXED32</code>, <code>SFIXED64</code>, <code>UINT</code>, or <code>SINT</code> on <code>@OmniBufField</code> for explicit wire overrides. Nullable fields (<code>T?</code>) omit <code>null</code> values on encode.',
  },
  cs: {
    title: 'C# type defaults',
    nativeLabel: 'C# type',
    rows: [
      { nativeType: 'byte, ushort, uint', protoType: 'uint32' },
      { nativeType: 'ulong', protoType: 'uint64' },
      { nativeType: 'sbyte, short, int', protoType: 'sint32' },
      { nativeType: 'long', protoType: 'sint64' },
      { nativeType: 'enum', protoType: 'enum (underlying type)' },
      { nativeType: 'bool', protoType: 'bool' },
      { nativeType: 'float / double', protoType: 'float / double' },
      { nativeType: 'string / byte[]', protoType: 'string / bytes' },
      { nativeType: 'class, struct, record', protoType: 'message' },
      { nativeType: 'T[], List<T>', protoType: 'repeated T' },
      { nativeType: 'Dictionary<K, V>', protoType: 'map<K, V>' },
    ],
    noteHtml:
      'Enums follow their underlying integer type (signed <code>sint32</code> by default). Override an integer field with <code>Wire = OmniBufWireType.Fixed32</code>, <code>Fixed64</code>, <code>Sfixed32</code>, <code>Sfixed64</code>, <code>Uint</code>, or <code>Sint</code>, or set <code>KeyWire</code> and <code>ValueWire</code> on dictionaries. Nullable types (<code>T?</code>) omit <code>null</code> values and encode non-null values as <code>T</code>.',
  },
  php: {
    title: 'PHP property type defaults',
    nativeLabel: 'PHP type',
    rows: [
      { nativeType: 'int', protoType: 'sint64' },
      { nativeType: 'bool', protoType: 'bool' },
      { nativeType: 'float', protoType: 'double' },
      { nativeType: 'string (or untyped)', protoType: 'string' },
      { nativeType: 'Class', protoType: 'message' },
      { nativeType: 'array', protoType: 'repeated / map' },
    ],
    noteHtml:
      'Untyped properties default to <code>string</code>, <code>int</code> defaults to signed <code>sint64</code>, and <code>float</code> defaults to <code>double</code>. Pass a type string to <code>#[OmniBufField]</code> (such as <code>&apos;uint32&apos;</code>, <code>&apos;uint64&apos;</code>, <code>&apos;fixed32&apos;</code>, <code>&apos;fixed64&apos;</code>, <code>&apos;float32&apos;</code>, or <code>&apos;bytes&apos;</code>) to override it. PHP arrays carry no element types at runtime, so repeated fields need <code>elementWire:</code> and maps need <code>wire: &apos;map&apos;</code> with <code>keyWire:</code> and <code>valueWire:</code>.',
  },
  es: {
    title: 'TypeScript / JS type mapping',
    nativeLabel: 'TypeScript type',
    rows: [
      { nativeType: 'number (uint32 / fixed32)', protoType: 'uint32 / fixed32' },
      { nativeType: 'number (sint32 / sfixed32)', protoType: 'sint32 / sfixed32' },
      { nativeType: 'bigint (uint64 / fixed64)', protoType: 'uint64 / fixed64' },
      { nativeType: 'bigint (sint64 / sfixed64)', protoType: 'sint64 / sfixed64' },
      { nativeType: 'boolean', protoType: 'bool' },
      { nativeType: 'number (float / double)', protoType: 'float / double' },
      { nativeType: 'string', protoType: 'string' },
      { nativeType: 'Uint8Array', protoType: 'bytes' },
      { nativeType: 'number (enum)', protoType: 'enum' },
      { nativeType: 'interface / Message<T>', protoType: 'message' },
      { nativeType: 'T[]', protoType: 'repeated T' },
      { nativeType: 'Record<K, V>', protoType: 'map<K, V>' },
    ],
    noteHtml:
      'Every field in <code>defineMessage</code> names its wire type explicitly (<code>uint32</code>, <code>sint64</code>, <code>fixed32</code>, <code>float</code>, <code>double</code>, <code>string</code>, <code>bytes</code>, <code>uint32[]</code>, <code>submsg</code>, or <code>map</code>). 64-bit ints use <code>bigint</code> so JS floats don&apos;t silently round them.',
  },
  swift: {
    title: 'Swift 6 type mapping',
    nativeLabel: 'Swift type',
    rows: [
      { nativeType: 'UInt32 / UInt64', protoType: 'uint32 / uint64' },
      { nativeType: 'Int32 / Int64', protoType: 'sint32 / sint64' },
      { nativeType: 'Bool', protoType: 'bool' },
      { nativeType: 'Float / Double', protoType: 'float / double' },
      { nativeType: 'String', protoType: 'string' },
      { nativeType: 'Data, [UInt8]', protoType: 'bytes' },
      { nativeType: 'RawRepresentable (Int32)', protoType: 'enum' },
      { nativeType: 'OmniBufStruct, Indirect<T>', protoType: 'message' },
      { nativeType: '[T]', protoType: 'repeated T' },
      { nativeType: '[K: V]', protoType: 'map<K, V>' },
    ],
    noteHtml:
      '<code>Field.*</code> constructors in <code>OmniBufStructSchema</code> bind Swift key paths directly to wire types (including <code>Field.fixed32</code>, <code>Field.sfixed32</code>, <code>Field.fixed64</code>, and <code>Field.sfixed64</code>). Optional fields (<code>T?</code>) omit <code>nil</code> on encode.',
  },
  dart: {
    title: 'Dart 3 type mapping',
    nativeLabel: 'Dart type',
    rows: [
      { nativeType: 'int (uint32 / uint64)', protoType: 'uint32 / uint64' },
      { nativeType: 'int (sint32 / sint64)', protoType: 'sint32 / sint64' },
      { nativeType: 'bool', protoType: 'bool' },
      { nativeType: 'double (float32 / float64)', protoType: 'float / double' },
      { nativeType: 'String', protoType: 'string' },
      { nativeType: 'Uint8List', protoType: 'bytes' },
      { nativeType: 'Enum', protoType: 'enum' },
      { nativeType: 'Class (OmniBufSchema<T>)', protoType: 'message' },
      { nativeType: 'List<T>', protoType: 'repeated T' },
      { nativeType: 'Map<K, V>', protoType: 'map<K, V>' },
    ],
    noteHtml:
      'Dart has a single 64-bit <code>int</code> and 64-bit <code>double</code> type, so <code>OmniBufSchemaField</code> factories (<code>uint32</code>, <code>uint64</code>, <code>sint32</code>, <code>sint64</code>, <code>fixed32</code>, <code>sfixed32</code>, <code>fixed64</code>, <code>sfixed64</code>, <code>float32</code>, <code>float64</code>) pick the exact wire encoding for each field.',
  },
  elixir: {
    title: 'Elixir type mapping',
    nativeLabel: 'Elixir type',
    rows: [
      { nativeType: 'non_neg_integer() (:uint32 / :uint64)', protoType: 'uint32 / uint64' },
      { nativeType: 'integer() (:sint32 / :sint64)', protoType: 'sint32 / sint64' },
      { nativeType: 'boolean() (:bool)', protoType: 'bool' },
      { nativeType: 'float() (:float / :double)', protoType: 'float / double' },
      { nativeType: 'String.t() (:string)', protoType: 'string' },
      { nativeType: 'binary() (:bytes)', protoType: 'bytes' },
      { nativeType: 'atom() | integer() (:enum)', protoType: 'enum' },
      { nativeType: 'struct() (Module)', protoType: 'message' },
      { nativeType: '[T] ({:repeated, T})', protoType: 'repeated T' },
      { nativeType: '%{K => V} ({:map, K, V})', protoType: 'map<K, V>' },
    ],
    noteHtml:
      'Each <code>field</code> declaration in <code>use OmniBuf.Schema</code> picks its wire type explicitly (<code>:uint32</code>, <code>:uint64</code>, <code>:sint32</code>, <code>:sint64</code>, <code>:fixed32</code>, <code>:sfixed32</code>, <code>:fixed64</code>, <code>:sfixed64</code>, <code>:float</code>, <code>:double</code>, <code>:string</code>, <code>:bytes</code>). Fields set to <code>nil</code> are omitted on encode.',
  },
  rb: {
    title: 'Ruby type mapping',
    nativeLabel: 'Ruby type',
    rows: [
      { nativeType: 'Integer (:uint32 / :uint64)', protoType: 'uint32 / uint64' },
      { nativeType: 'Integer (:sint32 / :sint64)', protoType: 'sint32 / sint64' },
      {
        nativeType: 'Integer (:fixed32 / :sfixed32 / :fixed64 / :sfixed64)',
        protoType: 'fixed32 / sfixed32 / fixed64 / sfixed64',
      },
      { nativeType: 'true / false (:bool)', protoType: 'bool' },
      { nativeType: 'Float (:float / :double)', protoType: 'float / double' },
      { nativeType: 'String (:string)', protoType: 'string' },
      { nativeType: 'String (ASCII-8BIT, :bytes)', protoType: 'bytes' },
      { nativeType: 'Integer / Symbol (:enum)', protoType: 'enum' },
      { nativeType: 'OmniBuf::Message (:message)', protoType: 'message' },
      { nativeType: 'Array<T> (repeated: true)', protoType: 'repeated T' },
      { nativeType: 'Hash<K, V> (:map)', protoType: 'map<K, V>' },
    ],
    noteHtml:
      'Each <code>field</code> declaration in <code>OmniBuf::Message</code> selects its wire type explicitly. Recursive message fields accept <code>class_name: :self</code>, and attributes left <code>nil</code> are skipped on encode.',
  },
  zig: {
    title: 'Zig comptime type defaults',
    nativeLabel: 'Zig type',
    rows: [
      { nativeType: 'u8, u16, u32 / u64', protoType: 'uint32 / uint64' },
      { nativeType: 'i8, i16, i32 / i64', protoType: 'sint32 / sint64' },
      { nativeType: 'bool', protoType: 'bool' },
      { nativeType: 'f32 / f64', protoType: 'float / double' },
      { nativeType: '[]const u8', protoType: 'string (or bytes via .wire = .bytes)' },
      { nativeType: 'enum', protoType: 'enum' },
      { nativeType: 'struct (with omnibuf_fields)', protoType: 'message' },
      { nativeType: '[]const T', protoType: 'repeated T' },
      { nativeType: '[]const MapEntry(K, V)', protoType: 'map<K, V>' },
      { nativeType: '?T', protoType: 'optional T' },
    ],
    noteHtml:
      'Pass <code>.wire = omnibuf.WireOverride.fixed32</code>, <code>.fixed64</code>, <code>.sfixed32</code>, <code>.sfixed64</code>, <code>.uint</code>, <code>.sint</code>, or <code>.bytes</code> inside <code>pub const omnibuf_fields</code>. Optional fields (<code>?T</code>) omit <code>null</code> on encode.',
  },
  blood: {
    title: 'Blood wire type mapping',
    nativeLabel: 'Blood type',
    rows: [
      { nativeType: 'u32 / u64', protoType: 'uint32 / uint64' },
      { nativeType: 'i32 / i64', protoType: 'sint32 / sint64' },
      {
        nativeType: 'u32 / i32 / u64 / i64 (fixed)',
        protoType: 'fixed32 / sfixed32 / fixed64 / sfixed64',
      },
      { nativeType: 'bool', protoType: 'bool' },
      { nativeType: 'f32 / f64', protoType: 'float / double' },
      { nativeType: 'String / Span<u8>', protoType: 'string / bytes' },
      { nativeType: 'Message (trait)', protoType: 'message' },
      { nativeType: 'Vec<T> / Span<T>', protoType: 'repeated T' },
      { nativeType: 'Vec<(K, V)>', protoType: 'map<K, V>' },
      { nativeType: 'Option<T> / Box<T>', protoType: 'optional / recursive message' },
    ],
    noteHtml:
      '<code>Encoder</code> and <code>Decoder</code> expose explicit methods per wire type (<code>write_uint_field</code>, <code>write_sint_field</code>, <code>write_fixed32_field</code>, <code>write_fixed64_field</code>, <code>write_f32_field</code>, <code>write_f64_field</code>) with checked narrowing on 32-bit reads and SIMD UTF-8 validation via <code>std.bytes.validate_utf8</code>.',
  },
  unity: {
    title: 'Unity C# type defaults',
    nativeLabel: 'Unity / C# type',
    rows: [
      { nativeType: 'byte, ushort, uint / ulong', protoType: 'uint32 / uint64' },
      { nativeType: 'sbyte, short, int / long', protoType: 'sint32 / sint64' },
      { nativeType: 'bool', protoType: 'bool' },
      { nativeType: 'float / double', protoType: 'float / double' },
      { nativeType: 'string / byte[]', protoType: 'string / bytes' },
      { nativeType: 'enum', protoType: 'enum' },
      { nativeType: 'Vector2, Vector3, Vector4, Quaternion', protoType: 'message (Unity math)' },
      { nativeType: 'Color, Color32, Bounds, Rect', protoType: 'message (Unity math)' },
      { nativeType: '[OmniBufMessage] partial struct / class', protoType: 'message' },
      { nativeType: 'T[], List<T>', protoType: 'repeated T' },
      { nativeType: 'Dictionary<K, V>', protoType: 'map<K, V>' },
    ],
    noteHtml:
      '<code>[OmniBufMessage]</code> and <code>[OmniBufField]</code> run through a <code>netstandard2.0</code> Roslyn source generator at compile time so IL2CPP and AOT builds never need runtime reflection emit. Override integer widths with <code>Wire = OmniBufWireType.Fixed32</code>, <code>Fixed64</code>, <code>Sfixed32</code>, or <code>Sfixed64</code>.',
  },
  godot: {
    title: 'Godot 4 Variant type mapping',
    nativeLabel: 'Godot type',
    rows: [
      { nativeType: 'int (uint / sint / fixed)', protoType: 'uint64 / sint64 / fixed64' },
      { nativeType: 'bool', protoType: 'bool' },
      { nativeType: 'float (float32 / float64)', protoType: 'float / double' },
      { nativeType: 'String', protoType: 'string' },
      { nativeType: 'PackedByteArray', protoType: 'bytes' },
      { nativeType: 'Vector2, Vector3, Vector4, Quaternion', protoType: 'message (Variant codec)' },
      { nativeType: 'Color, Transform3D', protoType: 'message (Variant codec)' },
      { nativeType: 'Dictionary', protoType: 'message / map' },
      { nativeType: 'Array, Packed*Array', protoType: 'repeated T' },
    ],
    noteHtml:
      '<code>OmniBufEncoder</code> and <code>OmniBufVariant</code> encode Godot <code>Dictionary</code>, <code>PackedByteArray</code>, and built-in math types directly. Both the pure GDScript runtime and the C++20 SIMD <code>OmniBufNative</code> GDExtension emit identical wire bytes.',
  },
  luau: {
    title: 'Luau / Lua schema type mapping',
    nativeLabel: 'Luau / Lua type',
    rows: [
      {
        nativeType: 'number (uint32 / sint32 / fixed32 / sfixed32)',
        protoType: 'uint32 / sint32 / fixed32 / sfixed32',
      },
      { nativeType: 'U64 / I64 pair (hi, lo)', protoType: 'uint64 / sint64 / fixed64 / sfixed64' },
      { nativeType: 'boolean', protoType: 'bool' },
      { nativeType: 'number (float / double)', protoType: 'float / double' },
      { nativeType: 'string', protoType: 'string' },
      { nativeType: 'buffer / string (bytes)', protoType: 'bytes' },
      {
        nativeType: 'Vector2, Vector3, CFrame, Color3, UDim2',
        protoType: 'message (Roblox adapter)',
      },
      { nativeType: '{ [string]: any } (defineSchema)', protoType: 'message' },
      { nativeType: '{ T } (repeated)', protoType: 'repeated T' },
      { nativeType: '{ [K]: V } (map)', protoType: 'map<K, V>' },
    ],
    noteHtml:
      'Luau numbers are IEEE-754 doubles with 53-bit integer precision, so 64-bit fields use exact <code>hi</code>/<code>lo</code> 32-bit pairs via <code>u64FromDecimal</code> or <code>u64FromNumber</code>. On Love2D and Defold, <code>lua/compat_buffer.lua</code> polyfills Luau&apos;s <code>buffer</code> and <code>bit32</code> APIs.',
  },
  gamemaker: {
    title: 'GameMaker GML type mapping',
    nativeLabel: 'GML type',
    rows: [
      { nativeType: 'real / int64 (uint / sint / fixed)', protoType: 'uint64 / sint64 / fixed64' },
      { nativeType: 'bool', protoType: 'bool' },
      { nativeType: 'real (float32 / float64)', protoType: 'float / double' },
      { nativeType: 'string', protoType: 'string' },
      { nativeType: 'buffer', protoType: 'bytes' },
      { nativeType: 'struct ({ ... })', protoType: 'message' },
      { nativeType: 'array ([ ... ])', protoType: 'repeated T' },
    ],
    noteHtml:
      '<code>omnibuf_encode_struct</code> writes GML structs straight into a GameMaker <code>buffer</code> with optional <code>Field #0</code> names, while <code>OmniBufEncoder</code> picks explicit integer widths (<code>write_uint</code>, <code>write_sint</code>, <code>write_fixed32</code>, <code>write_fixed64</code>).',
  },
  unreal: {
    title: 'Unreal Engine 5 C++20 type defaults',
    nativeLabel: 'UE5 C++20 type',
    rows: [
      { nativeType: 'uint8 .. uint32 / uint64', protoType: 'uint32 / uint64' },
      { nativeType: 'int8 .. int32 / int64', protoType: 'sint32 / sint64' },
      { nativeType: 'bool', protoType: 'bool' },
      { nativeType: 'float / double', protoType: 'float / double' },
      { nativeType: 'FString, FName', protoType: 'string' },
      { nativeType: 'TArray<uint8>', protoType: 'bytes' },
      {
        nativeType: 'FVector, FVector2D, FVector4, FQuat, FRotator',
        protoType: 'message (UE5 adapter)',
      },
      { nativeType: 'FTransform, FColor, FLinearColor, FGuid', protoType: 'message (UE5 adapter)' },
      { nativeType: 'StructTraits<T> struct', protoType: 'message' },
      { nativeType: 'TArray<T>', protoType: 'repeated T' },
      { nativeType: 'TMap<K, V>', protoType: 'map<K, V>' },
      { nativeType: 'TOptional<T>, TUniquePtr<T>', protoType: 'optional T' },
    ],
    noteHtml:
      '<code>OmniBufUnrealAdapters.h</code> binds UE5 containers and math types straight to <code>omnibuf::StructTraits&lt;T&gt;</code>. <code>FString</code> validates UTF-16/UTF-32 surrogate pairs into strict UTF-8 on encode, and <code>TMap</code> supports deterministic UTF-8 byte-order sorting.',
  },
};
