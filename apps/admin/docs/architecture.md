# Frontend architecture: apps/admin

An overview of the admin app as the code stands today: which pages exist, which components they
render, and where their data comes from. Everything here is read from the source; where the code
leaves something open, the text says so instead of filling the gap.

Each section comes in four levels. Level 1 is the quick overview and is always shown; Levels 2–4
are collapsed and add detail step by step, ending with the full diagram in Level 4.

Keep this file in step with the code (see `CLAUDE.md` → Conventions).

## Legend

The same colours are used in every diagram, at every level.

| Category      | Colour            | What it is                                                         |
| ------------- | ----------------- | ------------------------------------------------------------------ |
| Page          | blue              | A `page.tsx` or `not-found.tsx` in `app/`                          |
| Layout        | purple            | A `layout.tsx` in `app/`                                           |
| Component     | green             | A React component in `components/` (or `next/react` built-in)      |
| Zustand store | orange            | A Zustand store in `lib/`                                          |
| Mock data     | grey, dashed edge | A mock-data module in `lib/` that stands in for the Convex backend |
| Convex        | teal, hexagon     | The Convex backend: queries and mutations in `convex/`             |

```mermaid
flowchart LR
  P[Page]:::page
  L[Layout]:::layout
  C[Component]:::component
  S[(Zustand store)]:::store
  M[/Mock data/]:::mock
  X{{Convex backend}}:::convex

  classDef page fill:#DBEAFE,stroke:#1D4ED8,color:#1E3A8A
  classDef layout fill:#EDE9FE,stroke:#6D28D9,color:#4C1D95
  classDef component fill:#DCFCE7,stroke:#15803D,color:#14532D
  classDef store fill:#FFEDD5,stroke:#C2410C,color:#7C2D12
  classDef mock fill:#F3F4F6,stroke:#4B5563,color:#1F2937,stroke-dasharray:4 3
  classDef convex fill:#CCFBF1,stroke:#0F766E,color:#134E4A
```

In the data-flow diagrams, solid arrows carry data down to where it is shown; dashed arrows carry
changes back up to a store or to the Convex backend.

## 1. Pages and routes

### Level 1

```mermaid
flowchart TD
  Base["Base frame"]:::layout
  Admin["Admin area with menu"]:::layout
  Inbox["Feedback inbox"]:::page
  Settings["Settings: categories"]:::page
  Empty["Empty platform pages for later"]:::page
  Out["Logged-out page"]:::page
  Missing["Page not found"]:::page

  Base --> Admin
  Base --> Out
  Base --> Missing
  Admin --> Inbox
  Admin --> Settings
  Admin --> Empty
  Admin -. "unknown platform" .-> Missing

  classDef page fill:#DBEAFE,stroke:#1D4ED8,color:#1E3A8A
  classDef layout fill:#EDE9FE,stroke:#6D28D9,color:#4C1D95
  classDef component fill:#DCFCE7,stroke:#15803D,color:#14532D
  classDef store fill:#FFEDD5,stroke:#C2410C,color:#7C2D12
  classDef mock fill:#F3F4F6,stroke:#4B5563,color:#1F2937,stroke-dasharray:4 3
  classDef convex fill:#CCFBF1,stroke:#0F766E,color:#134E4A
```

Every page sits in one base frame; the inbox, the settings page and the empty platform pages also
get the admin menu, while the logged-out page does not. There is one page-not-found page: it shows the menu for an unknown
platform, and no menu for any other unknown address.

<details>
<summary>Level 2</summary>

```mermaid
flowchart TD
  Root["RootLayout"]:::layout
  Admin["AdminLayout<br/>(admin) group"]:::layout
  Home["Inbox<br/>/"]:::page
  Platform["Platform page<br/>/platforms/[platform]"]:::page
  Settings["Settings<br/>/settings<br/>categories"]:::page
  LoggedOut["Logged out<br/>/logged-out"]:::page
  NotFound["Not found<br/>menu only for an unknown platform"]:::page

  Root --> Admin
  Root --> LoggedOut
  Root --> NotFound
  Admin --> Home
  Admin --> Platform
  Admin --> Settings
  Platform -. "unknown platform" .-> NotFound

  classDef page fill:#DBEAFE,stroke:#1D4ED8,color:#1E3A8A
  classDef layout fill:#EDE9FE,stroke:#6D28D9,color:#4C1D95
  classDef component fill:#DCFCE7,stroke:#15803D,color:#14532D
  classDef store fill:#FFEDD5,stroke:#C2410C,color:#7C2D12
  classDef mock fill:#F3F4F6,stroke:#4B5563,color:#1F2937,stroke-dasharray:4 3
  classDef convex fill:#CCFBF1,stroke:#0F766E,color:#134E4A
```

</details>

<details>
<summary>Level 3</summary>

```mermaid
flowchart TD
  MockWorkspace[/"lib/mock-workspace.ts"/]:::mock
  MockCategories[/"lib/mock-categories.ts"/]:::mock
  MockPlatforms[/"lib/mock-platforms.ts"/]:::mock
  Convex{{"Convex: tickets"}}:::convex
  CategoryStore[("useCategoriesStore")]:::store
  PlatformStore[("usePlatformsStore")]:::store

  Root["RootLayout"]:::layout
  Admin["AdminLayout"]:::layout
  AppShell["AppShell"]:::component
  SideMenu["SideMenu"]:::component

  Home["/"]:::page
  Inbox["Inbox"]:::component
  Platform["/platforms/[platform]"]:::page
  Settings["/settings"]:::page
  CategorySettings["CategorySettings"]:::component

  LoggedOut["/logged-out"]:::page
  NotFound["not-found"]:::page

  Root --> Admin
  Root --> LoggedOut
  Root --> NotFound
  MockWorkspace -- "mock: lib/mock-workspace.ts" --> Admin
  Admin -- "props: user, menu, children" --> AppShell
  Admin -- "props: workspace, user" --> SideMenu
  AppShell -- "children" --> Home
  AppShell -- "children" --> Platform
  AppShell -- "children" --> Settings
  Platform -. "notFound()" .-> NotFound
  AppShell -. "children, for notFound() in (admin)" .-> NotFound
  Home --> Inbox
  Settings --> CategorySettings

  Convex -- "convex: useTickets" --> SideMenu
  Convex -- "convex: useTickets" --> Inbox
  MockCategories -- "mock: lib/mock-categories.ts" --> CategoryStore
  CategoryStore -- "zustand: useCategoriesStore" --> CategorySettings
  CategoryStore -- "zustand: useCategoriesStore" --> Inbox
  MockPlatforms -- "mock: lib/mock-platforms.ts" --> PlatformStore
  PlatformStore -- "zustand: usePlatformsStore" --> SideMenu
  PlatformStore -- "zustand: usePlatformsStore" --> Inbox
  MockPlatforms -- "mock: static params, name" --> Platform

  classDef page fill:#DBEAFE,stroke:#1D4ED8,color:#1E3A8A
  classDef layout fill:#EDE9FE,stroke:#6D28D9,color:#4C1D95
  classDef component fill:#DCFCE7,stroke:#15803D,color:#14532D
  classDef store fill:#FFEDD5,stroke:#C2410C,color:#7C2D12
  classDef mock fill:#F3F4F6,stroke:#4B5563,color:#1F2937,stroke-dasharray:4 3
  classDef convex fill:#CCFBF1,stroke:#0F766E,color:#134E4A
```

</details>

<details>
<summary>Level 4</summary>

```mermaid
flowchart TD
  Root["RootLayout<br/>app/layout.tsx"]:::layout

  Admin["AdminLayout<br/>app/(admin)/layout.tsx<br/>route group: adds no URL segment"]:::layout
  LoggedOut["/logged-out<br/>app/logged-out/page.tsx"]:::page
  NotFound["not-found<br/>app/not-found.tsx<br/>also the not-found boundary inside (admin)"]:::page

  Home["/<br/>app/(admin)/page.tsx"]:::page
  Platform["/platforms/[platform]<br/>app/(admin)/platforms/[platform]/page.tsx<br/>static params: slugs in mockPlatforms"]:::page
  Settings["/settings<br/>app/(admin)/settings/page.tsx"]:::page

  Root --> Admin
  Root --> LoggedOut
  Root --> NotFound
  Admin --> Home
  Admin --> Platform
  Admin --> Settings
  Platform -. "notFound() for an unknown platform" .-> NotFound

  classDef page fill:#DBEAFE,stroke:#1D4ED8,color:#1E3A8A
  classDef layout fill:#EDE9FE,stroke:#6D28D9,color:#4C1D95
  classDef component fill:#DCFCE7,stroke:#15803D,color:#14532D
  classDef store fill:#FFEDD5,stroke:#C2410C,color:#7C2D12
  classDef mock fill:#F3F4F6,stroke:#4B5563,color:#1F2937,stroke-dasharray:4 3
  classDef convex fill:#CCFBF1,stroke:#0F766E,color:#134E4A
```

The `(admin)` route group decides whether a page gets the side menu: everything inside it is
wrapped by `AdminLayout` (and so by `AppShell` and `SideMenu`), while `/logged-out` sits directly
under `RootLayout` with no menu. There is one not-found page, `app/not-found.tsx`, and where it
renders depends on how it is reached. For unmatched URLs (e.g. `/foo`) it renders under
`RootLayout` only, without the menu. Because `(admin)` is a route group directly under `app/`,
Next.js also puts it as the not-found boundary inside `AdminLayout`, so `notFound()` from
`/platforms/[platform]` (which builds only the slugs in `lib/mock-platforms.ts`) renders it inside the
admin frame, with the menu. This comes from Next.js, not from our code: the server HTML for
`/platforms/foo` leaves the menu out, but the page the browser renders has it.
`/platforms/[platform]` is a placeholder with a heading only (the platform's name, looked up by slug); `/settings` shows the Categories card
(spec 006).

</details>

## 2. Component tree

### Level 1

```mermaid
flowchart TD
  Convex["Connection to the backend"]:::component
  Frame["Admin frame"]:::layout
  Menu["Menu"]:::component
  TopBar["Top bar on small screens"]:::component
  Inbox["Feedback inbox"]:::page
  KeyNums["Key numbers"]:::component
  Parts["List of feedback and the open feedback"]:::component
  Settings["Settings"]:::page
  Categories["Category list and the add dialog"]:::component

  Convex --> Frame
  Frame --> TopBar
  Frame --> Menu
  Frame --> Inbox
  Inbox --> KeyNums
  Inbox --> Parts
  Frame --> Settings
  Settings --> Categories

  classDef page fill:#DBEAFE,stroke:#1D4ED8,color:#1E3A8A
  classDef layout fill:#EDE9FE,stroke:#6D28D9,color:#4C1D95
  classDef component fill:#DCFCE7,stroke:#15803D,color:#14532D
  classDef store fill:#FFEDD5,stroke:#C2410C,color:#7C2D12
  classDef mock fill:#F3F4F6,stroke:#4B5563,color:#1F2937,stroke-dasharray:4 3
  classDef convex fill:#CCFBF1,stroke:#0F766E,color:#134E4A
```

Every page sits inside the connection to the Convex backend. The admin frame puts a menu (and a top bar on small screens) around the page. The inbox shows a
row of key numbers above a list of feedback next to the one that is open; the settings page shows
the categories, each with an on/off switch, and a dialog to add one.

<details>
<summary>Level 2</summary>

```mermaid
flowchart TD
  Root["RootLayout"]:::layout
  Provider["ConvexClientProvider"]:::component
  AdminLayout["AdminLayout"]:::layout
  AppShell["AppShell"]:::component
  TopBar["TopBar"]:::component
  SideMenu["SideMenu"]:::component
  Home["Inbox page<br/>/"]:::page
  Inbox["Inbox"]:::component
  KeyNumbers["KeyNumbers"]:::component
  TicketList["TicketList"]:::component
  TicketDetail["TicketDetail"]:::component
  Settings["Settings page<br/>/settings"]:::page
  CategorySettings["CategorySettings"]:::component
  CategoryRow["CategoryRow"]:::component
  AddCategoryModal["AddCategoryModal"]:::component

  Root --> Provider --> AdminLayout
  AdminLayout --> AppShell
  AppShell --> TopBar
  AppShell --> SideMenu
  AppShell --> Home
  Home --> Inbox
  Inbox --> KeyNumbers
  Inbox --> TicketList
  Inbox --> TicketDetail
  AppShell --> Settings
  Settings --> CategorySettings
  CategorySettings --> CategoryRow
  CategorySettings --> AddCategoryModal

  classDef page fill:#DBEAFE,stroke:#1D4ED8,color:#1E3A8A
  classDef layout fill:#EDE9FE,stroke:#6D28D9,color:#4C1D95
  classDef component fill:#DCFCE7,stroke:#15803D,color:#14532D
  classDef store fill:#FFEDD5,stroke:#C2410C,color:#7C2D12
  classDef mock fill:#F3F4F6,stroke:#4B5563,color:#1F2937,stroke-dasharray:4 3
  classDef convex fill:#CCFBF1,stroke:#0F766E,color:#134E4A
```

</details>

<details>
<summary>Level 3</summary>

```mermaid
flowchart TD
  MockWorkspace[/"lib/mock-workspace.ts"/]:::mock
  MockCategories[/"lib/mock-categories.ts"/]:::mock
  MockPlatforms[/"lib/mock-platforms.ts"/]:::mock
  Convex{{"Convex: tickets, replies, admin users"}}:::convex
  CategoryStore[("useCategoriesStore")]:::store
  PlatformStore[("usePlatformsStore")]:::store

  AdminLayout["AdminLayout"]:::layout
  AppShell["AppShell"]:::component
  TopBar["TopBar"]:::component
  SideMenu["SideMenu"]:::component
  NavItem["NavItem"]:::component
  UserBlock["UserBlock"]:::component

  Home["/"]:::page
  Inbox["Inbox"]:::component
  SearchBar["SearchBar"]:::component
  KeyNumbers["KeyNumbers"]:::component
  Toolbar["Toolbar"]:::component
  TicketList["TicketList"]:::component
  TicketRow["TicketRow"]:::component
  TicketDetail["TicketDetail"]:::component
  Sections["AttachmentList, ContextTable,<br/>ReplySection, ReplyActions"]:::component

  Settings["/settings"]:::page
  CategorySettings["CategorySettings"]:::component
  CategoryRow["CategoryRow ×n"]:::component
  AddCategoryModal["AddCategoryModal"]:::component

  Root["RootLayout"]:::layout
  Provider["ConvexClientProvider"]:::component
  Root -- "props: children" --> Provider
  Provider -- "props: children" --> AdminLayout
  MockWorkspace -- "mock: lib/mock-workspace.ts" --> AdminLayout
  AdminLayout -- "props: user, menu, children" --> AppShell
  AppShell -- "props: userName" --> TopBar
  AppShell -- "props: menu" --> SideMenu
  SideMenu -- "props: count, isActive" --> NavItem
  SideMenu -- "props: user, workspaceName" --> UserBlock
  AppShell -- "props: children" --> Home
  Home --> Inbox
  Convex -- "convex: useTickets" --> SideMenu
  Convex -- "convex: useTickets, useCurrentAdmin" --> Inbox
  Inbox -. "convex: useCreateReply, useCreateIssue" .-> Convex
  TicketDetail -. "convex: useMarkRead" .-> Convex
  Inbox -- "props" --> SearchBar
  Inbox -- "props" --> KeyNumbers
  Inbox -- "props" --> Toolbar
  Inbox -- "props" --> TicketList
  TicketList -- "props" --> TicketRow
  Inbox -- "props" --> TicketDetail
  TicketDetail -- "props" --> Sections
  AppShell -- "props: children" --> Settings
  Settings --> CategorySettings
  MockCategories -- "mock: lib/mock-categories.ts" --> CategoryStore
  CategoryStore -- "zustand: useCategoriesStore" --> CategorySettings
  CategoryStore -- "zustand: useCategoriesStore" --> Inbox
  CategorySettings -- "props" --> CategoryRow
  CategorySettings -- "props" --> AddCategoryModal
  MockPlatforms -- "mock: lib/mock-platforms.ts" --> PlatformStore
  PlatformStore -- "zustand: usePlatformsStore" --> SideMenu
  PlatformStore -- "zustand: usePlatformsStore" --> Inbox

  classDef page fill:#DBEAFE,stroke:#1D4ED8,color:#1E3A8A
  classDef layout fill:#EDE9FE,stroke:#6D28D9,color:#4C1D95
  classDef component fill:#DCFCE7,stroke:#15803D,color:#14532D
  classDef store fill:#FFEDD5,stroke:#C2410C,color:#7C2D12
  classDef mock fill:#F3F4F6,stroke:#4B5563,color:#1F2937,stroke-dasharray:4 3
  classDef convex fill:#CCFBF1,stroke:#0F766E,color:#134E4A
```

</details>

<details>
<summary>Level 4</summary>

Nesting is shown as parent → child. Icons are left out to keep the diagram readable. `Icon`
(`components/Icons/Icon.tsx`, an image from `public/icons`) is rendered by `AppShell`, `SideMenu`
(and its inner `PlatformIcon`), `UserBlock`, `UserAvatar`, `SearchBar`, `Toolbar`,
`AttachmentList`, `ContextTable` and `ReplyActions`. The inline SVG icons in `components/Icons`
take their size from the global `icon-size` class in `app/globals.css` and their colour from the
surrounding text (`currentColor`). `KeyNumbers` renders `InboxIcon`, `ProgressIcon`, `CheckIcon`
and `BugIcon` in its cards' colours, `TicketDetail` renders `BugIcon`, `TicketRow` renders
`PaperclipIcon` and `ReplyActions` renders `BranchIcon`. A category's icon is looked up in
`CATEGORY_ICONS` (`components/Icons/category-icons.ts`, one of seven SVG icons) and drawn inside a
`.category-badge--<colour>` circle by `TicketRow`, `CategoryRow` and the icon choices in
`AddCategoryModal`; `ArrowLeftIcon` is not rendered yet.

```mermaid
flowchart TD
  Root["RootLayout<br/>app/layout.tsx"]:::layout
  Provider["ConvexClientProvider<br/>client component, wraps every page"]:::component
  Root --> Provider
  Provider --> AdminLayout
  Provider --> NoMenu
  Provider --> NotFound

  subgraph AdminFrame["Admin frame: every page in (admin)"]
    AdminLayout["AdminLayout"]:::layout
    AppShell["AppShell"]:::component
    TopBar["TopBar"]:::component
    TopAvatar["UserAvatar"]:::component
    Suspense["Suspense<br/>(React)"]:::component
    FallbackMenu["SideMenu<br/>fallback, activeHref = null"]:::component
    SideMenu["SideMenu<br/>activeHref omitted"]:::component
    AtUrl["SideMenuAtCurrentUrl<br/>(in SideMenu.tsx)"]:::component
    UrlMenu["SideMenu<br/>activeHref from URL"]:::component
    NavItem["NavItem ×n<br/>workspace, platforms, settings"]:::component
    PlatformIcon["PlatformIcon<br/>(in SideMenu.tsx)"]:::component
    UserBlock["UserBlock"]:::component
    MenuAvatar["UserAvatar"]:::component

    AdminLayout --> AppShell
    AppShell --> TopBar --> TopAvatar
    AppShell -- "menu slot" --> Suspense
    Suspense -- fallback --> FallbackMenu
    Suspense --> SideMenu --> AtUrl --> UrlMenu
    UrlMenu --> NavItem
    UrlMenu --> PlatformIcon
    UrlMenu --> UserBlock --> MenuAvatar
    FallbackMenu -. "same children" .-> NavItem
  end

  subgraph HomePage["/"]
    Home["Home<br/>app/(admin)/page.tsx"]:::page
    Inbox["Inbox"]:::component
    SearchBar["SearchBar"]:::component
    KeyNumbers["KeyNumbers<br/>4 cards, nothing to click"]:::component
    Toolbar["Toolbar"]:::component
    TicketList["TicketList"]:::component
    TicketRow["TicketRow ×n<br/>category badge inline"]:::component
    StatusBadge["StatusBadge"]:::component
    TicketDetail["TicketDetail"]:::component
    AttachmentList["AttachmentList"]:::component
    ContextTable["ContextTable"]:::component
    ReplySection["ReplySection"]:::component
    ReplyActions["ReplyActions"]:::component

    Home --> Inbox
    Inbox --> SearchBar
    Inbox --> KeyNumbers
    Inbox --> Toolbar
    Inbox --> TicketList --> TicketRow
    TicketRow --> StatusBadge
    Inbox --> TicketDetail
    TicketDetail --> AttachmentList
    TicketDetail --> ContextTable
    TicketDetail --> ReplySection
    TicketDetail --> ReplyActions
  end

  subgraph SettingsPage["/settings"]
    Settings["SettingsPage<br/>app/(admin)/settings/page.tsx"]:::page
    CategorySettings["CategorySettings<br/>client component"]:::component
    CategoryRow["CategoryRow ×n<br/>badge, name, switch"]:::component
    AddCategoryModal["AddCategoryModal<br/>native dialog, only while open"]:::component

    Settings --> CategorySettings
    CategorySettings --> CategoryRow
    CategorySettings --> AddCategoryModal
  end

  subgraph Placeholders["Pages with no components of their own"]
    Platform["/platforms/[platform]"]:::page
  end

  subgraph NoMenu["Outside (admin): RootLayout and ConvexClientProvider only"]
    LoggedOut["/logged-out"]:::page
  end

  NotFound["not-found<br/>with or without the menu"]:::page

  AppShell -- "children (main)" --> Home
  AppShell -- "children (main)" --> SettingsPage
  AppShell -- "children (main)" --> Placeholders
  AppShell -. "children (main), for notFound() in (admin)" .-> NotFound
  NoMenu ~~~ NotFound

  classDef page fill:#DBEAFE,stroke:#1D4ED8,color:#1E3A8A
  classDef layout fill:#EDE9FE,stroke:#6D28D9,color:#4C1D95
  classDef component fill:#DCFCE7,stroke:#15803D,color:#14532D
  classDef store fill:#FFEDD5,stroke:#C2410C,color:#7C2D12
  classDef mock fill:#F3F4F6,stroke:#4B5563,color:#1F2937,stroke-dasharray:4 3
  classDef convex fill:#CCFBF1,stroke:#0F766E,color:#134E4A
```

`RootLayout` wraps every page in `ConvexClientProvider`, a client component that creates one `ConvexReactClient` (a WebSocket to the Convex backend, URL from `NEXT_PUBLIC_CONVEX_URL`) and shares it through `ConvexProvider`, so any client component below can call Convex hooks. `SideMenu` and `Inbox` read the tickets
from Convex, and `Inbox` and `TicketDetail` change them through Convex mutations (see section 3).
`SideMenu` renders itself up to three times: `AdminLayout` wraps it in `<Suspense>` because
`usePathname` can suspend on unknown platform URLs, so the fallback is the same menu with nothing
highlighted, and the real one hands off to `SideMenuAtCurrentUrl`, which reads the URL and renders
`SideMenu` again with `activeHref` set. `Inbox` reads the tickets and keeps its own view state,
and shows "Indlæser…" instead of the inbox until the tickets have arrived. Its children get
props only, except `TicketDetail`, which marks the open ticket as read itself
(`KeyNumbers` is a plain list of four cards above the toolbar, with no buttons or links), and
both `ReplySection` and `ReplyActions` are exported from the same file,
`components/inbox/ReplySection/ReplySection.tsx`. On `/settings`, `CategorySettings` reads the
category store and renders one `CategoryRow` per category in a loop; `AddCategoryModal` is
mounted only while the dialog is open, so each opening starts empty. Both sub-components get
props only. The platform placeholder page and the not-found page
render only HTML and `next/link`; the not-found page renders inside `AppShell` for an unknown
platform and under `RootLayout` alone for any other unknown URL (see section 1, Level 4).

</details>

## 3. Data flow

### Level 1

```mermaid
flowchart TD
  Sample[/"Sample data<br/>(stand-in for the database)"/]:::mock
  Frame["Admin frame"]:::layout
  Database{{"Database"}}:::convex
  CategoryMemory[("Shared category memory")]:::store
  PlatformMemory[("Shared platform memory")]:::store
  Menu["Menu"]:::component
  Inbox["Inbox"]:::component
  KeyNums["Key numbers"]:::component
  Settings["Settings"]:::component

  Sample -- "workspace and user" --> Frame
  Sample -- "categories" --> CategoryMemory
  Sample -- "platforms" --> PlatformMemory
  PlatformMemory -- "platform names" --> Menu
  PlatformMemory -- "platform names" --> Inbox
  CategoryMemory -- "categories" --> Settings
  CategoryMemory -- "names, icons, colours" --> Inbox
  Settings -. "added, switched on/off" .-> CategoryMemory
  Frame -- "workspace and user" --> Menu
  Database -- "number of new feedback" --> Menu
  Database -- "feedback" --> Inbox
  Inbox -- "new, in progress, done, bugs this week" --> KeyNums
  Inbox -. "read, replied, issue created" .-> Database

  classDef page fill:#DBEAFE,stroke:#1D4ED8,color:#1E3A8A
  classDef layout fill:#EDE9FE,stroke:#6D28D9,color:#4C1D95
  classDef component fill:#DCFCE7,stroke:#15803D,color:#14532D
  classDef store fill:#FFEDD5,stroke:#C2410C,color:#7C2D12
  classDef mock fill:#F3F4F6,stroke:#4B5563,color:#1F2937,stroke-dasharray:4 3
  classDef convex fill:#CCFBF1,stroke:#0F766E,color:#134E4A
```

All feedback lives in the database. The menu and the inbox both watch it, so when the inbox
changes a feedback, the menu's count of new feedback and the inbox's key numbers update at once.
Categories and platforms still come from sample data. Categories live in a shared memory: a
category added in settings shows up in the inbox's category filter straight away. The platforms
live in a second shared memory, read by the menu and the inbox; nothing changes them yet.

<details>
<summary>Level 2</summary>

```mermaid
flowchart TD
  MockWorkspace[/"mockWorkspace, mockUser"/]:::mock
  MockCategories[/"mockCategories"/]:::mock
  MockPlatforms[/"mockPlatforms"/]:::mock
  PlatformStore[("usePlatformsStore")]:::store
  Convex{{"Convex"}}:::convex
  CategoryStore[("useCategoriesStore")]:::store
  CategorySettings["CategorySettings"]:::component
  AdminLayout["AdminLayout"]:::layout
  AppShell["AppShell"]:::component
  SideMenu["SideMenu"]:::component
  Inbox["Inbox"]:::component
  KeyNumbers["KeyNumbers"]:::component
  TicketDetail["TicketDetail"]:::component

  MockWorkspace -- "mock" --> AdminLayout
  AdminLayout -- "props" --> AppShell
  AdminLayout -- "props" --> SideMenu
  Convex -- "convex" --> SideMenu
  Convex -- "convex" --> Inbox
  Inbox -- "props" --> KeyNumbers
  Inbox -- "props" --> TicketDetail
  Inbox -. "convex" .-> Convex
  TicketDetail -. "convex" .-> Convex
  MockCategories -- "mock" --> CategoryStore
  CategoryStore -- "zustand" --> CategorySettings
  CategoryStore -- "zustand" --> Inbox
  CategorySettings -. "zustand" .-> CategoryStore
  MockPlatforms -- "mock" --> PlatformStore
  PlatformStore -- "zustand" --> SideMenu
  PlatformStore -- "zustand" --> Inbox

  classDef page fill:#DBEAFE,stroke:#1D4ED8,color:#1E3A8A
  classDef layout fill:#EDE9FE,stroke:#6D28D9,color:#4C1D95
  classDef component fill:#DCFCE7,stroke:#15803D,color:#14532D
  classDef store fill:#FFEDD5,stroke:#C2410C,color:#7C2D12
  classDef mock fill:#F3F4F6,stroke:#4B5563,color:#1F2937,stroke-dasharray:4 3
  classDef convex fill:#CCFBF1,stroke:#0F766E,color:#134E4A
```

</details>

<details>
<summary>Level 3</summary>

```mermaid
flowchart TD
  MockWorkspace[/"lib/mock-workspace.ts"/]:::mock
  MockCategories[/"lib/mock-categories.ts"/]:::mock
  MockPlatforms[/"lib/mock-platforms.ts"/]:::mock
  Convex{{"Convex<br/>tickets, replies, adminUsers"}}:::convex
  CategoryStore[("useCategoriesStore")]:::store
  PlatformStore[("usePlatformsStore")]:::store

  AdminLayout["AdminLayout"]:::layout
  AppShell["AppShell"]:::component
  TopBar["TopBar"]:::component
  SideMenu["SideMenu"]:::component

  CategorySettings["CategorySettings<br/>dialog open: useState"]:::component
  CategoryRow["CategoryRow"]:::component
  AddCategoryModal["AddCategoryModal<br/>draft: useState"]:::component

  Inbox["Inbox<br/>view state: useReducer"]:::component
  SearchBar["SearchBar"]:::component
  KeyNumbers["KeyNumbers"]:::component
  Toolbar["Toolbar"]:::component
  TicketList["TicketList"]:::component
  TicketDetail["TicketDetail"]:::component

  MockWorkspace -- "mock: lib/mock-workspace.ts" --> AdminLayout
  AdminLayout -- "props: user" --> AppShell
  AppShell -- "props: userName" --> TopBar
  AdminLayout -- "props: workspace, user" --> SideMenu
  Convex -- "convex: useTickets" --> SideMenu
  Convex -- "convex: useTickets, useCurrentAdmin" --> Inbox
  Inbox -- "props: search" --> SearchBar
  Inbox -- "props: key numbers" --> KeyNumbers
  Inbox -- "props: filters, counts" --> Toolbar
  Inbox -- "props: visible tickets" --> TicketList
  Inbox -- "props: selected ticket" --> TicketDetail
  Inbox -. "convex: useCreateReply, useCreateIssue" .-> Convex
  TicketDetail -. "convex: useMarkRead" .-> Convex
  MockCategories -- "mock: lib/mock-categories.ts" --> CategoryStore
  CategoryStore -- "zustand: useCategoriesStore" --> CategorySettings
  CategoryStore -- "zustand: useCategoriesStore" --> Inbox
  Inbox -- "props: categories" --> Toolbar
  Inbox -- "props: categories" --> TicketList
  CategorySettings -- "props: category" --> CategoryRow
  CategorySettings -- "props: categories" --> AddCategoryModal
  CategoryRow -. "props: onToggle" .-> CategorySettings
  AddCategoryModal -. "props: onAdd, onClose" .-> CategorySettings
  CategorySettings -. "zustand: useCategoriesStore" .-> CategoryStore
  MockPlatforms -- "mock: lib/mock-platforms.ts" --> PlatformStore
  PlatformStore -- "zustand: usePlatformsStore" --> SideMenu
  PlatformStore -- "zustand: usePlatformsStore" --> Inbox
  Inbox -- "props: platforms" --> TicketList

  classDef page fill:#DBEAFE,stroke:#1D4ED8,color:#1E3A8A
  classDef layout fill:#EDE9FE,stroke:#6D28D9,color:#4C1D95
  classDef component fill:#DCFCE7,stroke:#15803D,color:#14532D
  classDef store fill:#FFEDD5,stroke:#C2410C,color:#7C2D12
  classDef mock fill:#F3F4F6,stroke:#4B5563,color:#1F2937,stroke-dasharray:4 3
  classDef convex fill:#CCFBF1,stroke:#0F766E,color:#134E4A
```

</details>

<details>
<summary>Level 4</summary>

```mermaid
flowchart TD
  MockWorkspace[/"lib/mock-workspace.ts<br/>mockWorkspace, mockUser"/]:::mock
  Convex{{"Convex backend<br/>convex/tickets.ts: getAll, markRead, createIssue<br/>convex/replies.ts: create<br/>convex/adminUsers.ts: getCurrent"}}:::convex
  MockCategories[/"lib/mock-categories.ts<br/>mockCategories"/]:::mock
  CategoryStore[("useCategoriesStore<br/>lib/categories/store.ts<br/>{ categories }")]:::store
  MockPlatforms[/"lib/mock-platforms.ts<br/>mockPlatforms"/]:::mock
  PlatformStore[("usePlatformsStore<br/>lib/platforms/store.ts<br/>{ platforms }")]:::store
  CategorySettings["CategorySettings"]:::component
  CategoryRow["CategoryRow"]:::component
  AddCategoryModal["AddCategoryModal"]:::component

  AdminLayout["AdminLayout"]:::layout
  AppShell["AppShell"]:::component
  TopBar["TopBar"]:::component
  SideMenu["SideMenu"]:::component
  NavItem["NavItem"]:::component
  UserBlock["UserBlock"]:::component

  Inbox["Inbox<br/>view state: useReducer"]:::component
  SearchBar["SearchBar"]:::component
  KeyNumbers["KeyNumbers"]:::component
  Toolbar["Toolbar"]:::component
  TicketList["TicketList"]:::component
  TicketRow["TicketRow"]:::component
  TicketDetail["TicketDetail"]:::component
  Sections["AttachmentList, ContextTable,<br/>ReplySection, ReplyActions"]:::component

  MockWorkspace -- "mock: lib/mock-workspace.ts" --> AdminLayout

  AdminLayout -- "props: user" --> AppShell
  AppShell -- "props: userName" --> TopBar
  AdminLayout -- "props: workspace, user" --> SideMenu
  Convex -- "convex: useTickets → tickets.getAll<br/>tickets (empty while loading) → getNewCounts" --> SideMenu
  MockPlatforms -- "mock: lib/mock-platforms.ts<br/>initial state" --> PlatformStore
  PlatformStore -- "zustand: usePlatformsStore<br/>platforms → menu items, counts per platform" --> SideMenu
  PlatformStore -- "zustand: usePlatformsStore<br/>platforms → names, search" --> Inbox
  SideMenu -- "props: href, label, count, isActive" --> NavItem
  SideMenu -- "props: user, workspaceName" --> UserBlock

  Convex -- "convex: useTickets → tickets.getAll<br/>tickets with sender, attachments, replies" --> Inbox
  Convex -- "convex: useCurrentAdmin → adminUsers.getCurrent<br/>admin" --> Inbox
  Inbox -- "props: search" --> SearchBar
  Inbox -- "props: numbers<br/>getKeyNumbers(tickets, categories, now)" --> KeyNumbers
  Inbox -- "props: filters, sortOrder, counts" --> Toolbar
  Inbox -- "props: visible tickets, platforms, selectedId, now" --> TicketList
  TicketList -- "props: ticket, category, platform, isSelected, now" --> TicketRow
  Inbox -- "props: selected ticket, its category and platform, replyDraft, notice" --> TicketDetail
  TicketDetail -- "props: ticket fields" --> Sections

  Inbox -. "convex: useCreateReply → replies.create (sets status done, completedAt)<br/>useCreateIssue → tickets.createIssue" .-> Convex
  TicketDetail -. "convex: useMarkRead → tickets.markRead" .-> Convex

  MockCategories -- "mock: lib/mock-categories.ts<br/>initial state" --> CategoryStore
  CategoryStore -- "zustand: useCategoriesStore<br/>categories" --> CategorySettings
  CategoryStore -- "zustand: useCategoriesStore<br/>categories → filter options, badges" --> Inbox
  Inbox -- "props: categories" --> Toolbar
  Inbox -- "props: categories" --> TicketList
  CategorySettings -- "props: category, onToggle" --> CategoryRow
  CategorySettings -- "props: categories, onAdd, onClose" --> AddCategoryModal
  CategorySettings -. "zustand: useCategoriesStore<br/>addCategory, toggleCategory" .-> CategoryStore

  classDef page fill:#DBEAFE,stroke:#1D4ED8,color:#1E3A8A
  classDef layout fill:#EDE9FE,stroke:#6D28D9,color:#4C1D95
  classDef component fill:#DCFCE7,stroke:#15803D,color:#14532D
  classDef store fill:#FFEDD5,stroke:#C2410C,color:#7C2D12
  classDef mock fill:#F3F4F6,stroke:#4B5563,color:#1F2937,stroke-dasharray:4 3
  classDef convex fill:#CCFBF1,stroke:#0F766E,color:#134E4A
```

There are four data sources: `AdminLayout` is the only reader of the workspace and user mock and
passes them down as props, categories and platforms live in their own Zustand stores, and ticket
data lives in the Convex database. `useTickets` (`lib/tickets/use-tickets.ts`) wraps
`useQuery(api.tickets.getAll)`, which returns every ticket with its sender, attachments and
replies joined in. Its type, `ConvexTicket` in `lib/types.ts`, is derived from that query's
return type. `SideMenu` (unread counts) and `Inbox` both call `useTickets`; the Convex client
shares one live subscription between them, so opening a ticket updates the menu count at once.
While the tickets load, `Inbox` shows "Indlæser…" and `SideMenu` counts an empty list.

Ticket changes are Convex mutations, each behind a small hook: `TicketDetail` calls
`tickets.markRead` (`useMarkRead`) when an unread ticket is opened; `Inbox` calls
`replies.create` (`useCreateReply`), which inserts the reply and sets the ticket's status to done
and `completedAt`, and `tickets.createIssue` (`useCreateIssue`), which sets `githubIssueCreated`
and moves an unfinished ticket to in progress. Both show their success notice only after the
mutation resolves, and a failure notice if it throws. A reply needs the replying admin's id, which
`Inbox` gets from `useCurrentAdmin` (`adminUsers.getCurrent`); until there is a login, that query
returns the first admin user. The key numbers are not stored anywhere: `Inbox` counts them on
every render with the pure `getKeyNumbers` (`lib/tickets/key-numbers.ts`) from all tickets, the
categories and the current time (`useNow`), never from the filtered list, so search and filters
do not change them; "done in the last 30 days" uses the `completedAt` that `replies.create` sets.
Search, filters, sort order, the open ticket, the reply draft and the notice are local
`useReducer` state in `Inbox` (`lib/inbox/state.ts`), flow down as props, and reset when the page
is hidden; the highlighted menu item comes from the URL (`usePathname`), not from any store.

Categories (spec 006) live in `useCategoriesStore`, seeded from `mockCategories`. A ticket's
`categoryId` is a category `_id`; `Inbox` reads the store and passes the categories to `Toolbar`
(filter options, every category, on or off) and to `TicketList`/`TicketRow` and `TicketDetail`
(name, icon, colour). A ticket counts as a bug when its category's icon is `bug`.
`CategorySettings` changes the categories through `addCategory` and `toggleCategory`,
which run the pure `categoriesReducer` (`lib/categories/state.ts`); `validateCategoryName` there
refuses blank and duplicate names. The on/off switch only records whether the future AI may use a
category; the inbox ignores it.

Platforms live in `usePlatformsStore`, seeded from `mockPlatforms`; nothing changes them yet, so
the store has no actions. A ticket's `platformId` is a platform `_id`. `SideMenu` lists the
platforms by `sortOrder`, links them by `slug` and counts new tickets per platform `_id`;
`Inbox` passes the platforms to `TicketList`/`TicketRow` and `TicketDetail`/`ContextTable`
(the name) and to the search, which matches on the platform name. The `/platforms/[platform]`
page is a server component, so it reads `mockPlatforms` directly instead of the store. The side
menu's platform icons are still chosen by slug in `SideMenu.tsx`; a platform without a designed
icon gets the GEOtracking one.

Unclear in the code:

- The tickets come from Convex, but categories and platforms are still mock data with mock ids.
  A Convex ticket's `categoryId` and `platformId` therefore match no entry in the stores, so the
  inbox shows no category badges or platform names, and the bug key numbers stay at 0, until
  categories and platforms also come from Convex.
- `tickets.getAll` returns every ticket in every workspace and checks no login; scoping to the
  admin's workspace is not done yet.
- Nothing resets the category store on log-out any more (`ResetTickets` did this until it was
  removed with the old ticket store). The store has no persistence middleware, so a full page
  reload still brings back the mock categories.
- `lib/tickets/state.ts` (the old `ticketsReducer`), `lib/mock-feedback.ts` and the old `Ticket`
  type in `lib/types.ts` are no longer used by the app, only by tests.
- The side menu shows unread counts per platform, but `/platforms/[platform]` does not read the
  tickets or filter them yet; it is a placeholder.

</details>
