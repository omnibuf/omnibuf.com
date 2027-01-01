export type LanguageKey =
  | 'go'
  | 'es'
  | 'rs'
  | 'py'
  | 'cpp'
  | 'nano'
  | 'java'
  | 'kt'
  | 'cs'
  | 'swift'
  | 'dart'
  | 'php'
  | 'elixir'
  | 'rb'
  | 'zig'
  | 'blood'
  | 'unity'
  | 'godot'
  | 'luau'
  | 'gamemaker'
  | 'unreal';

export type DatabaseKey = 'sqlite' | 'duckdb' | 'postgres';

export type ToolingPageKey =
  'tooling' | 'tooling-cli' | 'tooling-editors' | 'tooling-devtools' | 'tooling-traffic';

export type PageKey =
  | 'home'
  | 'how-it-works'
  | 'compare'
  | 'benchmarks'
  | 'spec'
  | 'runtimes'
  | ToolingPageKey
  | LanguageKey
  | DatabaseKey
  | 'none';

export interface LanguageEntry {
  key: LanguageKey;
  category: 'language' | 'game';
  label: string;
  shortLabel: string;
  href: string;
  repoUrl: string;
  packageLabel: string;
  shortPackage: string;
  summary: string;
  status: 'stable' | 'experimental';
}

export const languages: LanguageEntry[] = [
  {
    key: 'go',
    category: 'language',
    label: 'Go',
    shortLabel: 'Go',
    href: '/go',
    repoUrl: 'https://github.com/omnibuf/omnibuf-go',
    packageLabel: 'github.com/omnibuf/omnibuf-go',
    shortPackage: 'omnibuf-go',
    summary: 'Zero-alloc codecs, struct tags, protobuf-go reflection, Opaque views, gRPC/Connect.',
    status: 'experimental',
  },
  {
    key: 'es',
    category: 'language',
    label: 'TypeScript / JS',
    shortLabel: 'TS / JS',
    href: '/es',
    repoUrl: 'https://github.com/omnibuf/omnibuf-es',
    packageLabel: '@omnibuf/core',
    shortPackage: '@omnibuf/core',
    summary:
      'defineMessage schemas, protobuf-es reflection, and buf codegen for Node and browsers.',
    status: 'experimental',
  },
  {
    key: 'rs',
    category: 'language',
    label: 'Rust',
    shortLabel: 'Rust',
    href: '/rs',
    repoUrl: 'https://github.com/omnibuf/omnibuf-rs',
    packageLabel: 'omnibuf',
    shortPackage: 'omnibuf',
    summary: '#[derive(OmniBuf)], buffa and prost bridges, zero-copy views, and buf codegen.',
    status: 'experimental',
  },
  {
    key: 'py',
    category: 'language',
    label: 'Python',
    shortLabel: 'Python',
    href: '/py',
    repoUrl: 'https://github.com/omnibuf/omnibuf-py',
    packageLabel: 'omnibuf',
    shortPackage: 'omnibuf',
    summary:
      'Prebuilt Rust-backed wheels, annotated dataclasses, protobuf-py support, and buf codegen.',
    status: 'experimental',
  },
  {
    key: 'cpp',
    category: 'language',
    label: 'C++',
    shortLabel: 'C++',
    href: '/cpp',
    repoUrl: 'https://github.com/omnibuf/omnibuf-cpp',
    packageLabel: 'omnibuf/omnibuf.hpp',
    shortPackage: 'omnibuf-cpp',
    summary:
      'Header-only C++20 runtime, compile-time StructTraits, descriptor sets, and buf codegen.',
    status: 'experimental',
  },
  {
    key: 'nano',
    category: 'language',
    label: 'C (Nano)',
    shortLabel: 'C99',
    href: '/nano',
    repoUrl: 'https://github.com/omnibuf/omnibuf-nano',
    packageLabel: 'omnibuf-nano',
    shortPackage: 'omnibuf-nano',
    summary:
      'Static-bounds C99 runtime with zero heap allocation for microcontrollers and firmware.',
    status: 'experimental',
  },
  {
    key: 'java',
    category: 'language',
    label: 'Java',
    shortLabel: 'Java',
    href: '/java',
    repoUrl: 'https://github.com/omnibuf/omnibuf-java',
    packageLabel: 'com.omnibuf:omnibuf-java',
    shortPackage: 'com.omnibuf',
    summary: 'Annotated Java 21 records and POJOs, protobuf-java interop, and generated codecs.',
    status: 'experimental',
  },
  {
    key: 'kt',
    category: 'language',
    label: 'Kotlin',
    shortLabel: 'Kotlin',
    href: '/kt',
    repoUrl: 'https://github.com/omnibuf/omnibuf-kt',
    packageLabel: 'com.omnibuf:omnibuf-kt',
    shortPackage: 'omnibuf-kt',
    summary:
      'Pure Kotlin Multiplatform core, kotlinx.serialization BinaryFormat, protobuf-kotlin bridge, and buf codegen.',
    status: 'experimental',
  },
  {
    key: 'cs',
    category: 'language',
    label: 'C# / .NET',
    shortLabel: 'C#',
    href: '/cs',
    repoUrl: 'https://github.com/omnibuf/omnibuf-cs',
    packageLabel: 'OmniBuf',
    shortPackage: 'OmniBuf',
    summary: 'Attribute-annotated records and classes, Google.Protobuf interop, and Span views.',
    status: 'experimental',
  },
  {
    key: 'swift',
    category: 'language',
    label: 'Swift',
    shortLabel: 'Swift',
    href: '/swift',
    repoUrl: 'https://github.com/omnibuf/omnibuf-swift',
    packageLabel: 'omnibuf-swift',
    shortPackage: 'omnibuf-swift',
    summary: 'Declarative Swift structs with key paths, SwiftProtobuf interop, and Opaque views.',
    status: 'experimental',
  },
  {
    key: 'dart',
    category: 'language',
    label: 'Dart',
    shortLabel: 'Dart',
    href: '/dart',
    repoUrl: 'https://github.com/omnibuf/omnibuf-dart',
    packageLabel: 'omnibuf',
    shortPackage: 'omnibuf',
    summary: 'Declarative OmniBufSchema codecs, package:protobuf support, and Dart 3 AOT codegen.',
    status: 'experimental',
  },
  {
    key: 'php',
    category: 'language',
    label: 'PHP',
    shortLabel: 'PHP',
    href: '/php',
    repoUrl: 'https://github.com/omnibuf/omnibuf-php',
    packageLabel: 'omnibuf/omnibuf',
    shortPackage: 'omnibuf/omnibuf',
    summary: 'PHP 8 attribute classes, google/protobuf interop, and optional native extension.',
    status: 'experimental',
  },
  {
    key: 'elixir',
    category: 'language',
    label: 'Elixir',
    shortLabel: 'Elixir',
    href: '/elixir',
    repoUrl: 'https://github.com/omnibuf/omnibuf-elixir',
    packageLabel: 'omnibuf',
    shortPackage: 'omnibuf',
    summary:
      'Compile-time OmniBuf.Schema DSL, elixir-protobuf support, and Rustler NIF acceleration.',
    status: 'experimental',
  },
  {
    key: 'rb',
    category: 'language',
    label: 'Ruby',
    shortLabel: 'Ruby',
    href: '/rb',
    repoUrl: 'https://github.com/omnibuf/omnibuf-rb',
    packageLabel: 'omnibuf',
    shortPackage: 'omnibuf',
    summary: 'Declarative Message DSL, google-protobuf bridge, and prebuilt Rust native SIMD gems.',
    status: 'experimental',
  },
  {
    key: 'zig',
    category: 'language',
    label: 'Zig',
    shortLabel: 'Zig',
    href: '/zig',
    repoUrl: 'https://github.com/omnibuf/omnibuf-zig',
    packageLabel: 'omnibuf-zig',
    shortPackage: 'omnibuf-zig',
    summary:
      'Zero-dependency Zig comptime codecs, @Vector SIMD kernels, and zero-copy Opaque views.',
    status: 'experimental',
  },
  {
    key: 'blood',
    category: 'language',
    label: 'Blood',
    shortLabel: 'Blood',
    href: '/blood',
    repoUrl: 'https://github.com/omnibuf/omnibuf-blood',
    packageLabel: 'omnibuf',
    shortPackage: 'omnibuf',
    summary:
      'Pure safe Blood runtime with zero capabilities, single-pass Encoder, and zero-decode Opaque views.',
    status: 'experimental',
  },
  {
    key: 'unity',
    category: 'game',
    label: 'Unity',
    shortLabel: 'Unity',
    href: '/unity',
    repoUrl: 'https://github.com/omnibuf/omnibuf-unity',
    packageLabel: 'com.omnibuf.unity',
    shortPackage: 'com.omnibuf.unity',
    summary:
      'IL2CPP-safe netstandard2.1 core, Roslyn source generator, Unity math codecs, and .obuf importer.',
    status: 'experimental',
  },
  {
    key: 'godot',
    category: 'game',
    label: 'Godot',
    shortLabel: 'Godot',
    href: '/godot',
    repoUrl: 'https://github.com/omnibuf/omnibuf-godot',
    packageLabel: 'addons/omnibuf',
    shortPackage: 'addons/omnibuf',
    summary:
      'C++20 SIMD GDExtension and pure GDScript runtime with Variant codecs and .obuf resources.',
    status: 'experimental',
  },
  {
    key: 'luau',
    category: 'game',
    label: 'Luau / Lua',
    shortLabel: 'Luau',
    href: '/luau',
    repoUrl: 'https://github.com/omnibuf/omnibuf-luau',
    packageLabel: 'omnibuf/omnibuf',
    shortPackage: 'omnibuf/omnibuf',
    summary:
      'Strict --!native Luau buffer runtime for Roblox and Lune plus a Lua 5.4 shim for Love2D and Defold.',
    status: 'experimental',
  },
  {
    key: 'gamemaker',
    category: 'game',
    label: 'GameMaker',
    shortLabel: 'GameMaker',
    href: '/gamemaker',
    repoUrl: 'https://github.com/omnibuf/omnibuf-gamemaker',
    packageLabel: 'omnibuf-gamemaker.yymps',
    shortPackage: 'omnibuf-gamemaker',
    summary:
      'Pure GML struct and buffer runtime plus an ISO C99 SIMD native extension bundled as a .yymps package.',
    status: 'experimental',
  },
  {
    key: 'unreal',
    category: 'game',
    label: 'Unreal Engine',
    shortLabel: 'Unreal',
    href: '/unreal',
    repoUrl: 'https://github.com/omnibuf/omnibuf-unreal',
    packageLabel: 'OmniBuf.uplugin',
    shortPackage: 'OmniBuf.uplugin',
    summary:
      'UE5 C++20 plugin with SIMD FString adapters, TArray/TMap traits, SaveGame helpers, and Blueprints.',
    status: 'experimental',
  },
];

export const languageRuntimes = languages.filter((l) => l.category === 'language');
export const gameEngineRuntimes = languages.filter((l) => l.category === 'game');

export interface DatabaseEntry {
  key: DatabaseKey;
  label: string;
  shortLabel: string;
  href: string;
  repoUrl: string;
  packageLabel: string;
  summary: string;
}

export const databaseRuntimes: DatabaseEntry[] = [
  {
    key: 'sqlite',
    label: 'SQLite',
    shortLabel: 'SQLite',
    href: '/sqlite',
    repoUrl: 'https://github.com/omnibuf/omnibuf-sqlite',
    packageLabel: 'omnibuf-sqlite',
    summary:
      'Loadable C++20 extension with generated column indexes, omnibuf_each, and in-place splicing.',
  },
  {
    key: 'duckdb',
    label: 'DuckDB',
    shortLabel: 'DuckDB',
    href: '/duckdb',
    repoUrl: 'https://github.com/omnibuf/omnibuf-duckdb',
    packageLabel: 'omnibuf.duckdb_extension',
    summary:
      'Vectorized C Extension API plugin with read_omnibuf ingestion and native LIST array extractors.',
  },
  {
    key: 'postgres',
    label: 'PostgreSQL',
    shortLabel: 'PostgreSQL',
    href: '/postgres',
    repoUrl: 'https://github.com/omnibuf/omnibuf-postgres',
    packageLabel: 'omnibuf-postgres',
    summary:
      'Rust pgrx extension for PG 15-19 with a native omnibuf type, jsonb casts, and ->/->> operators.',
  },
];

export const primaryNavPages = [
  { href: '/', key: 'home', label: 'Overview' },
  { href: '/how-it-works', key: 'how-it-works', label: 'How It Works' },
  { href: '/compare', key: 'compare', label: 'Compare' },
] as const;

export const languagesNavPage = {
  href: '/runtimes',
  key: 'runtimes',
  label: 'Runtimes',
} as const;

export const benchmarksNavPage = {
  href: '/benchmarks',
  key: 'benchmarks',
  label: 'Benchmarks',
} as const;

export interface ToolingEntry {
  key: Exclude<ToolingPageKey, 'tooling'>;
  href: string;
  label: string;
  desc: string;
  repoUrl: string;
}

export const toolingPages: ToolingEntry[] = [
  {
    key: 'tooling-cli',
    href: '/tooling/cli',
    label: 'CLI',
    desc: 'Decode, encode, and jq-query .obuf files',
    repoUrl: 'https://github.com/omnibuf/omnibuf-cli',
  },
  {
    key: 'tooling-editors',
    href: '/tooling/editors',
    label: 'Editor Plugins',
    desc: 'VS Code, JetBrains IDEs, and Neovim',
    repoUrl: 'https://github.com/omnibuf/omnibuf-vscode',
  },
  {
    key: 'tooling-devtools',
    href: '/tooling/devtools',
    label: 'DevTools',
    desc: 'Chrome, Chromium, and Firefox inspector',
    repoUrl: 'https://github.com/omnibuf/omnibuf-devtools',
  },
  {
    key: 'tooling-traffic',
    href: '/tooling/traffic',
    label: 'Traffic Inspection',
    desc: 'Wireshark, tshark, and mitmproxy',
    repoUrl: 'https://github.com/omnibuf/omnibuf-wireshark',
  },
];

export const cliNavPage = {
  href: '/tooling',
  key: 'tooling',
  label: 'Tooling',
  repoUrl: 'https://github.com/omnibuf',
} as const;

export const specNavPage = {
  href: '/spec/v1',
  key: 'spec',
  label: 'Specification',
} as const;

export const totalSitePages =
  primaryNavPages.length +
  languages.length +
  databaseRuntimes.length +
  toolingPages.length +
  4; /* Benchmarks + Runtimes + Tooling + Specification */

export function getGitHubUrlForPage(currentPage: PageKey): string {
  const lang = languages.find((l) => l.key === currentPage);
  if (lang) return lang.repoUrl;
  const db = databaseRuntimes.find((d) => d.key === currentPage);
  if (db) return db.repoUrl;
  const tool = toolingPages.find((t) => t.key === currentPage);
  if (tool) return tool.repoUrl;
  if (currentPage === 'tooling') return cliNavPage.repoUrl;
  return 'https://github.com/omnibuf';
}
