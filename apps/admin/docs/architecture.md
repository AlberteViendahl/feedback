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
| Zustand store | orange            | A Zustand store in `lib/` (none at the moment)                     |
| Mock data     | grey, dashed edge | A mock-data module in `lib/` that stands in for Convex (none left)  |
| Convex        | teal, hexagon     | The Convex backend: queries and mutations in `convex/`             |
| Server code   | yellow            | `proxy.ts` and the login routes in `app/auth/`: no page, they run on the Next.js server |

```mermaid
flowchart LR
  P[Page]:::page
  L[Layout]:::layout
  C[Component]:::component
  S[(Zustand store)]:::store
  M[/Mock data/]:::mock
  X{{Convex backend}}:::convex
  R[Server code]:::server

  classDef page fill:#DBEAFE,stroke:#1D4ED8,color:#1E3A8A
  classDef layout fill:#EDE9FE,stroke:#6D28D9,color:#4C1D95
  classDef component fill:#DCFCE7,stroke:#15803D,color:#14532D
  classDef store fill:#FFEDD5,stroke:#C2410C,color:#7C2D12
  classDef mock fill:#F3F4F6,stroke:#4B5563,color:#1F2937,stroke-dasharray:4 3
  classDef convex fill:#CCFBF1,stroke:#0F766E,color:#134E4A
  classDef server fill:#FEF9C3,stroke:#A16207,color:#713F12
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
  PlatformPages["One inbox per platform"]:::page
  Out["Logged-out page"]:::page
  Missing["Page not found"]:::page
  Check["Login check before every page"]:::server
  LoginPage["Login page"]:::page
  LinkPage["Page the email link opens"]:::page

  Check -- "logged in, or a page that needs no login" --> Base
  Base --> LoginPage
  Base --> LinkPage
  Base --> Admin
  Base --> Out
  Base --> Missing
  Admin --> Inbox
  Admin --> Settings
  Admin --> PlatformPages
  Admin -. "unknown platform" .-> Missing

  classDef page fill:#DBEAFE,stroke:#1D4ED8,color:#1E3A8A
  classDef layout fill:#EDE9FE,stroke:#6D28D9,color:#4C1D95
  classDef component fill:#DCFCE7,stroke:#15803D,color:#14532D
  classDef store fill:#FFEDD5,stroke:#C2410C,color:#7C2D12
  classDef mock fill:#F3F4F6,stroke:#4B5563,color:#1F2937,stroke-dasharray:4 3
  classDef convex fill:#CCFBF1,stroke:#0F766E,color:#134E4A
  classDef server fill:#FEF9C3,stroke:#A16207,color:#713F12
```

Every page sits in one base frame; the inbox, the settings page and the platform pages (each an
inbox with only that platform's feedback) also get the admin menu, while the logged-out page does not. There is one page-not-found page: it shows the menu for an unknown
platform, and no menu for any other unknown address. Before any page, a login check runs: someone
who is not logged in is sent to the login page, where they ask for a sign-in link by email; the
link opens a page that logs them in and sends them on to the inbox.

<details>
<summary>Level 2</summary>

```mermaid
flowchart TD
  Root["RootLayout"]:::layout
  Admin["AdminLayout<br/>(admin) group"]:::layout
  Home["Inbox<br/>/"]:::page
  Platform["Platform page<br/>/platforms/[platform]<br/>that platform's inbox"]:::page
  Settings["Settings<br/>/settings<br/>categories"]:::page
  LoggedOut["Logged out<br/>/logged-out"]:::page
  NotFound["Not found<br/>menu only for an unknown platform"]:::page
  Proxy["proxy.ts<br/>login check"]:::server
  AuthRoutes["Login routes<br/>/auth/signin, /auth/refresh, /auth/signout"]:::server

  LoginPage["Log ind<br/>/login"]:::page
  LinkPage["Sign-in link<br/>/sign-in-with-link"]:::page

  Proxy --> Root
  Root --> LoginPage
  Root --> LinkPage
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
  classDef server fill:#FEF9C3,stroke:#A16207,color:#713F12
```

</details>

<details>
<summary>Level 3</summary>

```mermaid
flowchart TD
  Convex{{"Convex: tickets, platforms, categories,<br/>workspace, admin"}}:::convex

  Root["RootLayout"]:::layout
  Admin["AdminLayout"]:::layout
  AppShell["AppShell"]:::component
  SideMenu["SideMenu"]:::component

  Home["/"]:::page
  Inbox["Inbox"]:::component
  Platform["/platforms/[platform]"]:::page
  PlatformInbox["PlatformInbox"]:::component
  Settings["/settings"]:::page
  CategorySettings["CategorySettings"]:::component

  LoggedOut["/logged-out"]:::page
  NotFound["not-found"]:::page

  Proxy["proxy.ts"]:::server
  AuthRoutes["/auth/signin, /auth/refresh, /auth/signout"]:::server

  Convex -- "auth: isAuthenticated" --> Proxy
  LoginPage["/login"]:::page
  LoginForm["LoginForm"]:::component
  LinkPage["/sign-in-with-link"]:::page
  SignInWithLink["SignInWithLink"]:::component

  Proxy -- "logged in, or a public page" --> Root
  AuthRoutes -. "auth: sign in, refresh, sign out" .-> Convex
  Root --> LoginPage --> LoginForm
  Root --> LinkPage --> SignInWithLink
  LoginForm -. "auth: send a link" .-> Convex
  SignInWithLink -. "the code from the link" .-> AuthRoutes
  Root --> Admin
  Root --> LoggedOut
  Root --> NotFound
  Admin -- "props: menu, children" --> AppShell
  Admin -- "renders, no props" --> SideMenu
  Convex -- "convex: useCurrentAdmin" --> AppShell
  Convex -- "convex: useCurrentWorkspace, useCurrentAdmin" --> SideMenu
  AppShell -- "children" --> Home
  AppShell -- "children" --> Platform
  AppShell -- "children" --> Settings
  PlatformInbox -. "notFound()" .-> NotFound
  AppShell -. "children, for notFound() in (admin)" .-> NotFound
  Home --> Inbox
  Platform --> PlatformInbox
  PlatformInbox -- "props: platformId" --> Inbox
  Settings --> CategorySettings

  Convex -- "convex: useTickets" --> SideMenu
  Convex -- "convex: useTickets" --> Inbox
  Convex -- "convex: useCategories" --> CategorySettings
  Convex -- "convex: useCategories" --> Inbox
  Convex -- "convex: usePlatforms" --> SideMenu
  Convex -- "convex: usePlatforms" --> Inbox
  Convex -- "convex: usePlatforms" --> PlatformInbox

  classDef page fill:#DBEAFE,stroke:#1D4ED8,color:#1E3A8A
  classDef layout fill:#EDE9FE,stroke:#6D28D9,color:#4C1D95
  classDef component fill:#DCFCE7,stroke:#15803D,color:#14532D
  classDef store fill:#FFEDD5,stroke:#C2410C,color:#7C2D12
  classDef mock fill:#F3F4F6,stroke:#4B5563,color:#1F2937,stroke-dasharray:4 3
  classDef convex fill:#CCFBF1,stroke:#0F766E,color:#134E4A
  classDef server fill:#FEF9C3,stroke:#A16207,color:#713F12
```

</details>

<details>
<summary>Level 4</summary>

```mermaid
flowchart TD
  Root["RootLayout<br/>app/layout.tsx"]:::layout
  Proxy["proxy.ts (next to app/)<br/>runs before every request except /auth,<br/>Next.js files and /icons"]:::server
  Login["/login<br/>app/login/page.tsx"]:::page
  LinkPage["/sign-in-with-link<br/>app/sign-in-with-link/page.tsx<br/>code read inside Suspense"]:::page
  SignIn["POST /auth/signin<br/>app/auth/signin/route.ts"]:::server
  Refresh["POST /auth/refresh<br/>app/auth/refresh/route.ts"]:::server
  SignOut["POST /auth/signout<br/>app/auth/signout/route.ts"]:::server

  Proxy -- "logged in, or /login, /sign-in-with-link, /logged-out" --> Root
  Proxy -. "logged out: redirect" .-> Login
  Proxy -. "logged in on /login: redirect to /" .-> Root
  Root --> Login
  Root --> LinkPage
  LinkPage -. "logged in: router.replace('/')" .-> Root
  SignIn ~~~ Refresh ~~~ SignOut

  Admin["AdminLayout<br/>app/(admin)/layout.tsx<br/>route group: adds no URL segment"]:::layout
  LoggedOut["/logged-out<br/>app/logged-out/page.tsx"]:::page
  NotFound["not-found<br/>app/not-found.tsx<br/>also the not-found boundary inside (admin)"]:::page

  Home["/<br/>app/(admin)/page.tsx"]:::page
  Platform["/platforms/[platform]<br/>app/(admin)/platforms/[platform]/page.tsx<br/>slug read inside Suspense"]:::page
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
  classDef server fill:#FEF9C3,stroke:#A16207,color:#713F12
```

The `(admin)` route group decides whether a page gets the side menu: everything inside it is
wrapped by `AdminLayout` (and so by `AppShell` and `SideMenu`), while `/logged-out` sits directly
under `RootLayout` with no menu. There is one not-found page, `app/not-found.tsx`, and where it
renders depends on how it is reached. For unmatched URLs (e.g. `/foo`) it renders under
`RootLayout` only, without the menu. Because `(admin)` is a route group directly under `app/`,
Next.js also puts it as the not-found boundary inside `AdminLayout`, so `notFound()` from
`/platforms/[platform]` (from `PlatformInbox`, for a slug that is not one of the current admin's platforms) renders it inside the
admin frame, with the menu. This comes from Next.js, not from our code: the server HTML for
`/platforms/foo` leaves the menu out, but the page the browser renders has it.
`proxy.ts` runs before every page request (Next.js only finds it next to `app/`). It asks Convex
whether the request's login cookie is valid (`isAuthenticated`, renewing the token first if it is
about to expire) and sends a logged-out visitor to `/login`; only `/login`, `/sign-in-with-link`
(where the emailed sign-in link lands) and `/logged-out` are open without a login, and a logged-in
visitor on `/login` is sent to `/`. Its `matcher` skips `/auth/...`, Next.js's own files and
`/icons/`. `/login` and `/sign-in-with-link` sit directly under `RootLayout`, without the menu,
like `/logged-out`; none of the three has a Figma design, so they use existing classes only.
`/sign-in-with-link` reads the `code` from the URL, which Cache Components only allows inside
`<Suspense>`, so the page renders its client component there with "Logger ind…" as the fallback.
The three login routes in `app/auth/` are route handlers, not pages: each is one line that
mounts a handler from `lib/serverAuth.ts` (see section 3, Level 4).
`/platforms/[platform]` shows the inbox with only that platform's feedback: the page has no `generateStaticParams`, because the platforms come from Convex and are not known at build time, so it reads the slug inside `<Suspense>` (as Cache Components requires for runtime params) and hands it to the client component `PlatformInbox`, which looks the platform up and renders `Inbox` with its `platformId`. As that lookup runs in the browser, an unknown platform shows the not-found page but answers with status 200, not 404. `/settings` shows the Categories card
(spec 006).

</details>

## 2. Component tree

### Level 1

```mermaid
flowchart TD
  Convex["Login and connection to the backend"]:::component
  Frame["Admin frame"]:::layout
  Menu["Menu"]:::component
  TopBar["Top bar on small screens"]:::component
  Inbox["Feedback inbox"]:::page
  KeyNums["Key numbers"]:::component
  Parts["List of feedback and the open feedback"]:::component
  Settings["Settings"]:::page
  Categories["Category list and the add dialog"]:::component
  Login["Login page"]:::page
  LoginForm["Email form, then 'check your inbox'"]:::component
  LinkPage["Page the email link opens"]:::page
  SignIn["'Logging in…' or what went wrong"]:::component

  Convex --> Login --> LoginForm
  Convex --> LinkPage --> SignIn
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
  classDef server fill:#FEF9C3,stroke:#A16207,color:#713F12
```

Every page sits inside the login and the connection to the Convex backend. The admin frame puts a menu (and a top bar on small screens) around the page. The inbox shows a
row of key numbers above a list of feedback next to the one that is open; the settings page shows
the categories, each with an on/off switch, and a dialog to add one. The login page and the page
the email link opens sit outside the admin frame, without a menu.

<details>
<summary>Level 2</summary>

```mermaid
flowchart TD
  Root["RootLayout"]:::layout
  Provider["ConvexAuthNextjsServerProvider"]:::component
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

  LoginPage["Login page<br/>/login"]:::page
  LoginForm["LoginForm"]:::component
  LinkPage["Sign-in link page<br/>/sign-in-with-link"]:::page
  SignInWithLink["SignInWithLink"]:::component

  Root --> Provider --> AdminLayout
  Provider --> LoginPage --> LoginForm
  Provider --> LinkPage --> SignInWithLink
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
  classDef server fill:#FEF9C3,stroke:#A16207,color:#713F12
```

</details>

<details>
<summary>Level 3</summary>

```mermaid
flowchart TD
  Convex{{"Convex: tickets, replies, admin users, platforms, categories, workspaces"}}:::convex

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
  Provider["ConvexAuthNextjsServerProvider"]:::component
  Root -- "props: children" --> Provider
  Provider -- "props: children" --> AdminLayout
  LoginPage["/login"]:::page
  LoginForm["LoginForm"]:::component
  LinkPage["/sign-in-with-link"]:::page
  SignInWithLink["SignInWithLink"]:::component
  Provider -- "props: children" --> LoginPage --> LoginForm
  Provider -- "props: children" --> LinkPage --> SignInWithLink
  LoginForm -. "auth: useSendEmailMagicLink" .-> Convex
  SignInWithLink -. "auth: useSignInWithEmailMagicLink" .-> Convex
  AdminLayout -- "props: menu, children" --> AppShell
  Convex -- "convex: useCurrentAdmin" --> AppShell
  Convex -- "convex: useCurrentWorkspace, useCurrentAdmin" --> SideMenu
  AppShell -- "props: userName" --> TopBar
  AppShell -- "props: menu" --> SideMenu
  SideMenu -- "props: count, isActive" --> NavItem
  SideMenu -- "props: user, workspaceName" --> UserBlock
  AppShell -- "props: children" --> Home
  Home --> Inbox
  Convex -- "convex: useTickets" --> SideMenu
  Convex -- "convex: useTickets" --> Inbox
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
  Convex -- "convex: useCategories" --> CategorySettings
  Convex -- "convex: useCategories" --> Inbox
  CategorySettings -. "convex: useCreateCategory, useToggleCategory" .-> Convex
  CategorySettings -- "props" --> CategoryRow
  CategorySettings -- "props" --> AddCategoryModal
  Convex -- "convex: usePlatforms" --> SideMenu
  Convex -- "convex: usePlatforms" --> Inbox

  classDef page fill:#DBEAFE,stroke:#1D4ED8,color:#1E3A8A
  classDef layout fill:#EDE9FE,stroke:#6D28D9,color:#4C1D95
  classDef component fill:#DCFCE7,stroke:#15803D,color:#14532D
  classDef store fill:#FFEDD5,stroke:#C2410C,color:#7C2D12
  classDef mock fill:#F3F4F6,stroke:#4B5563,color:#1F2937,stroke-dasharray:4 3
  classDef convex fill:#CCFBF1,stroke:#0F766E,color:#134E4A
  classDef server fill:#FEF9C3,stroke:#A16207,color:#713F12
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
  RootSuspense["Suspense<br/>(React)"]:::component
  Provider["ConvexAuthNextjsServerProvider<br/>lib/convexAuth.tsx, wraps every page"]:::component
  Root --> RootSuspense --> Provider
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

  subgraph PlatformPage["/platforms/[platform]"]
    Platform["PlatformPage<br/>app/(admin)/platforms/[platform]/page.tsx"]:::page
    PlatformSuspense["Suspense<br/>(React), reads the slug"]:::component
    PlatformInbox["PlatformInbox<br/>client component,<br/>heading for screen readers only"]:::component
    PlatformPageInbox["Inbox<br/>platformId set: only this platform's tickets,<br/>same children as on /"]:::component

    Platform --> PlatformSuspense --> PlatformInbox --> PlatformPageInbox
  end

  subgraph NoMenu["Outside (admin): RootLayout and the auth provider only"]
    LoggedOut["/logged-out"]:::page
    Login["/login<br/>app/login/page.tsx"]:::page
    LoginForm["LoginForm<br/>client component: form, then 'Tjek din indbakke'"]:::component
    LinkPage["/sign-in-with-link<br/>app/sign-in-with-link/page.tsx"]:::page
    LinkSuspense["Suspense<br/>(React), fallback LoggingIn"]:::component
    SignInWithLink["SignInWithLink<br/>client component, reads ?code="]:::component
    CompleteSignIn["CompleteSignIn<br/>(in SignInWithLink.tsx)"]:::component
    LinkStates["LoggingIn or LinkError<br/>(in SignInWithLink.tsx)"]:::component

    Login --> LoginForm
    LinkPage --> LinkSuspense --> SignInWithLink --> CompleteSignIn --> LinkStates
    SignInWithLink -. "no code" .-> LinkStates
  end

  NotFound["not-found<br/>with or without the menu"]:::page

  AppShell -- "children (main)" --> Home
  AppShell -- "children (main)" --> SettingsPage
  AppShell -- "children (main)" --> PlatformPage
  AppShell -. "children (main), for notFound() in (admin)" .-> NotFound
  NoMenu ~~~ NotFound

  classDef page fill:#DBEAFE,stroke:#1D4ED8,color:#1E3A8A
  classDef layout fill:#EDE9FE,stroke:#6D28D9,color:#4C1D95
  classDef component fill:#DCFCE7,stroke:#15803D,color:#14532D
  classDef store fill:#FFEDD5,stroke:#C2410C,color:#7C2D12
  classDef mock fill:#F3F4F6,stroke:#4B5563,color:#1F2937,stroke-dasharray:4 3
  classDef convex fill:#CCFBF1,stroke:#0F766E,color:#134E4A
  classDef server fill:#FEF9C3,stroke:#A16207,color:#713F12
```

`RootLayout` wraps every page in `ConvexAuthNextjsServerProvider` (from `lib/convexAuth.tsx`, set up with `setupConvexAuthNextjs` from Convex Auth) inside `<Suspense>`: it reads the login cookies, which Cache Components only allows inside a Suspense boundary. It is a server component that hands the login token to a client provider from Convex Auth, which creates one `ConvexReactClient` (a WebSocket to the Convex backend, URL from `NEXT_PUBLIC_CONVEX_URL`) that sends the token with every call, so any client component below can call Convex hooks as the logged-in user. `SideMenu` and `Inbox` read the tickets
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
categories from Convex and renders one `CategoryRow` per category in a loop; `AddCategoryModal` is
mounted only while the dialog is open, so each opening starts empty. Both sub-components get
props only. The platform page renders `PlatformInbox` inside `<Suspense>`; it reads the
platforms with `usePlatforms`, shows nothing while they load, and then renders the same `Inbox` as
`/` with `platformId` set, keyed by the platform so that each platform starts with a fresh view.
The platform's name is an `sr-only` heading (the highlighted menu item and the tab title already
show it, and the search bar stays at the top) and the tab title (rendering `<title>` itself, as
`generateMetadata` runs on the server and cannot use the hook). The not-found page renders only HTML and `next/link`; it renders inside `AppShell` for an unknown
platform and under `RootLayout` alone for any other unknown URL (see section 1, Level 4).
`/login` renders `LoginForm` (`components/login/LoginForm/LoginForm.tsx`), which shows the email
form and, once the link is sent, a "Tjek din indbakke" card in its place; both use the
`card message-card` look of `/logged-out`. `/sign-in-with-link` renders `SignInWithLink`
(`components/login/SignInWithLink/SignInWithLink.tsx`) inside `<Suspense>`: it reads the `code`
from the URL and hands it to `CompleteSignIn`, which shows `LoggingIn` while it logs in and
`LinkError` (with a link back to `/login`) if it fails; without a code it shows `LinkError` at once.

</details>

## 3. Data flow

### Level 1

```mermaid
flowchart TD
  Frame["Admin frame"]:::layout
  Database{{"Database"}}:::convex
  Menu["Menu"]:::component
  Inbox["Inbox"]:::component
  KeyNums["Key numbers"]:::component
  Settings["Settings"]:::component
  Login["Login check"]:::server
  LoginPage["Login page"]:::component
  LinkPage["Link page"]:::component

  Database -- "is the login valid?" --> Login
  LoginPage -. "email: send me a link" .-> Database
  LinkPage -. "code from the link: log me in, if invited" .-> Database
  Menu -. "log out" .-> Database
  Database -- "user's name" --> Frame
  Database -- "platform names" --> Menu
  Database -- "platform names" --> Inbox
  Database -- "categories" --> Settings
  Database -- "names, icons, colours" --> Inbox
  Settings -. "added, switched on/off" .-> Database
  Database -- "workspace and user" --> Menu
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
  classDef server fill:#FEF9C3,stroke:#A16207,color:#713F12
```

All feedback lives in the database. The menu and the inbox both watch it, so when the inbox
changes a feedback, the menu's count of new feedback and the inbox's key numbers update at once.
The platforms come from the database too, read by the menu and the inbox; nothing changes them
yet. So do the categories: a category added in settings shows up in the inbox's category filter
straight away. The workspace and the user come from the database as well. Before each page, the
login check asks the database whether the visitor's login is still valid. To log in, the login
page sends the email to the database, which emails a link; the page the link opens sends its code
back, and the database logs the visitor in, but only if an admin user with that email exists: the
owners invite someone by adding an admin user with their email. Each admin then sees only their
own workspace. The menu's log-out button ends the login in the database and opens the logged-out
page.

<details>
<summary>Level 2</summary>

```mermaid
flowchart TD
  Convex{{"Convex"}}:::convex
  CategorySettings["CategorySettings"]:::component
  AdminLayout["AdminLayout"]:::layout
  AppShell["AppShell"]:::component
  SideMenu["SideMenu"]:::component
  Inbox["Inbox"]:::component
  KeyNumbers["KeyNumbers"]:::component
  TicketDetail["TicketDetail"]:::component
  Proxy["proxy.ts"]:::server
  AuthRoutes["app/auth routes"]:::server
  Provider["ConvexAuthNextjsServerProvider"]:::component

  Convex -- "auth" --> Proxy
  AuthRoutes -. "auth" .-> Convex
  Provider -. "login token" .-> Convex
  LoginForm["LoginForm"]:::component
  SignInWithLink["SignInWithLink"]:::component
  LoginForm -. "convex" .-> Convex
  SignInWithLink -. "auth" .-> AuthRoutes
  SideMenu -. "auth: log out" .-> AuthRoutes
  AdminLayout -- "props" --> AppShell
  Convex -- "convex" --> AppShell
  Convex -- "convex" --> SideMenu
  Convex -- "convex" --> Inbox
  Inbox -- "props" --> KeyNumbers
  Inbox -- "props" --> TicketDetail
  Inbox -. "convex" .-> Convex
  TicketDetail -. "convex" .-> Convex
  Convex -- "convex" --> CategorySettings
  CategorySettings -. "convex" .-> Convex

  classDef page fill:#DBEAFE,stroke:#1D4ED8,color:#1E3A8A
  classDef layout fill:#EDE9FE,stroke:#6D28D9,color:#4C1D95
  classDef component fill:#DCFCE7,stroke:#15803D,color:#14532D
  classDef store fill:#FFEDD5,stroke:#C2410C,color:#7C2D12
  classDef mock fill:#F3F4F6,stroke:#4B5563,color:#1F2937,stroke-dasharray:4 3
  classDef convex fill:#CCFBF1,stroke:#0F766E,color:#134E4A
  classDef server fill:#FEF9C3,stroke:#A16207,color:#713F12
```

</details>

<details>
<summary>Level 3</summary>

```mermaid
flowchart TD
  Convex{{"Convex<br/>tickets, replies, adminUsers, platforms, categories, workspaces"}}:::convex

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

  Proxy["proxy.ts"]:::server
  AuthRoutes["/auth/signin, /auth/refresh, /auth/signout"]:::server
  Provider["ConvexAuthNextjsServerProvider"]:::component

  Convex -- "auth: isAuthenticated, refreshSession" --> Proxy
  AuthRoutes -. "auth: signInWithEmailMagicLink, refreshSession, signOut" .-> Convex
  Provider -. "login token with every call" .-> Convex
  LoginForm["LoginForm<br/>email, sent, error: useState"]:::component
  SignInWithLink["SignInWithLink"]:::component
  LoginForm -. "auth: useSendEmailMagicLink → sendEmailMagicLink" .-> Convex
  SignInWithLink -. "auth: useSignInWithEmailMagicLink" .-> AuthRoutes
  UserBlock["UserBlock"]:::component
  SideMenu -- "props: user, workspaceName" --> UserBlock
  UserBlock -. "auth: signOut() → POST /auth/signout" .-> AuthRoutes
  AdminLayout -- "props: menu, children" --> AppShell
  Convex -- "convex: useCurrentAdmin" --> AppShell
  AppShell -- "props: userName" --> TopBar
  Convex -- "convex: useCurrentWorkspace, useCurrentAdmin" --> SideMenu
  Convex -- "convex: useTickets" --> SideMenu
  Convex -- "convex: useTickets" --> Inbox
  Inbox -- "props: search" --> SearchBar
  Inbox -- "props: key numbers" --> KeyNumbers
  Inbox -- "props: filters, counts" --> Toolbar
  Inbox -- "props: visible tickets" --> TicketList
  Inbox -- "props: selected ticket" --> TicketDetail
  Inbox -. "convex: useCreateReply, useCreateIssue" .-> Convex
  TicketDetail -. "convex: useMarkRead" .-> Convex
  Convex -- "convex: useCategories" --> CategorySettings
  Convex -- "convex: useCategories" --> Inbox
  Inbox -- "props: categories" --> Toolbar
  Inbox -- "props: categories" --> TicketList
  CategorySettings -- "props: category" --> CategoryRow
  CategorySettings -- "props: categories" --> AddCategoryModal
  CategoryRow -. "props: onToggle" .-> CategorySettings
  AddCategoryModal -. "props: onAdd, onClose" .-> CategorySettings
  CategorySettings -. "convex: useCreateCategory, useToggleCategory" .-> Convex
  Convex -- "convex: usePlatforms" --> SideMenu
  Convex -- "convex: usePlatforms" --> Inbox
  Inbox -- "props: platforms" --> TicketList

  classDef page fill:#DBEAFE,stroke:#1D4ED8,color:#1E3A8A
  classDef layout fill:#EDE9FE,stroke:#6D28D9,color:#4C1D95
  classDef component fill:#DCFCE7,stroke:#15803D,color:#14532D
  classDef store fill:#FFEDD5,stroke:#C2410C,color:#7C2D12
  classDef mock fill:#F3F4F6,stroke:#4B5563,color:#1F2937,stroke-dasharray:4 3
  classDef convex fill:#CCFBF1,stroke:#0F766E,color:#134E4A
  classDef server fill:#FEF9C3,stroke:#A16207,color:#713F12
```

</details>

<details>
<summary>Level 4</summary>

```mermaid
flowchart TD
  Convex{{"Convex backend<br/>convex/tickets.ts: getAll (current workspace), markRead, createIssue (own tickets only)<br/>convex/replies.ts: create (as the logged-in admin)<br/>convex/adminUsers.ts: getCurrent<br/>convex/platforms.ts: getAll<br/>convex/categories.ts: getAll, create, toggle<br/>convex/workspaces.ts: getCurrent<br/>convex/auth.ts: isAuthenticated, refreshSession, signOut,<br/>sendEmailMagicLink, signInWithEmailMagicLink<br/>convex/users.ts: createUser, onSignIn (invite check)<br/>convex/lib/currentAdmin.ts: getCurrentAdmin (the logged-in admin)"}}:::convex
  Proxy["proxy.ts<br/>convexAuthNextjsProxy (lib/convexAuth.tsx)"]:::server
  SignIn["/auth/signin<br/>auth.convexProxyHandler (lib/serverAuth.ts)"]:::server
  Refresh["/auth/refresh<br/>auth.refreshHandler"]:::server
  SignOut["/auth/signout<br/>auth.signOutHandler"]:::server
  Provider["ConvexAuthNextjsServerProvider<br/>lib/convexAuth.tsx"]:::component
  Cookies[("Login cookies<br/>access token, httpOnly refresh token")]

  Cookies -- "read" --> Proxy
  Convex -- "auth.isAuthenticated, auth.refreshSession<br/>valid? renew a token about to expire" --> Proxy
  SignIn -. "auth.signInWithEmailMagicLink (the only allowed sign-in)<br/>users.onSignIn refuses an address with no admin user<br/>then sets the cookies" .-> Convex
  Refresh -. "auth.refreshSession, then updates the cookies" .-> Convex
  SignOut -. "auth.signOut, then clears the cookies" .-> Convex
  Cookies -- "access token" --> Provider
  Provider -. "access token with every query and mutation" .-> Convex
  LoginForm["LoginForm<br/>email, sentTo, error: useState"]:::component
  SignInWithLink["SignInWithLink<br/>code from useSearchParams"]:::component
  Secret[("browser secret<br/>localStorage")]
  LoginForm -. "useSendEmailMagicLink → auth.sendEmailMagicLink({ email })<br/>emails the link through Resend, only to an invited address" .-> Convex
  LoginForm -. "browser secret from the answer" .-> Secret
  Secret -- "browser secret" --> SignInWithLink
  SignInWithLink -. "useSignInWithEmailMagicLink: code + browser secret" .-> SignIn
  PlatformInbox["PlatformInbox<br/>on /platforms/[platform]"]:::component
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


  AdminLayout -- "props: menu, children" --> AppShell
  Convex -- "convex: useCurrentAdmin → adminUsers.getCurrent<br/>admin's name" --> AppShell
  AppShell -- "props: userName (undefined while loading)" --> TopBar
  Convex -- "convex: useCurrentWorkspace → workspaces.getCurrent<br/>useCurrentAdmin → adminUsers.getCurrent" --> SideMenu
  Convex -- "convex: useTickets → tickets.getAll<br/>tickets (empty while loading) → getNewCounts" --> SideMenu
  Convex -- "convex: usePlatforms → platforms.getAll<br/>platforms → menu items, counts per platform" --> SideMenu
  Convex -- "convex: usePlatforms → platforms.getAll<br/>platforms → names, search" --> Inbox
  Convex -- "convex: usePlatforms → platforms.getAll<br/>platform by slug → screen-reader heading, tab title" --> PlatformInbox
  PlatformInbox -- "props: platformId<br/>Inbox keeps only that platform's tickets" --> Inbox
  SideMenu -- "props: href, label, count, isActive" --> NavItem
  SideMenu -- "props: user, workspaceName" --> UserBlock
  UserBlock -. "Log ud: signOut() (lib/auth/sign-out.ts)<br/>POST, then a full page load of /logged-out" .-> SignOut

  Convex -- "convex: useTickets → tickets.getAll<br/>tickets with sender, attachments, replies" --> Inbox
  Inbox -- "props: search" --> SearchBar
  Inbox -- "props: numbers<br/>getKeyNumbers(tickets, categories, now)" --> KeyNumbers
  Inbox -- "props: filters, sortOrder, counts" --> Toolbar
  Inbox -- "props: visible tickets, platforms, selectedId, now" --> TicketList
  TicketList -- "props: ticket, category, platform, isSelected, now" --> TicketRow
  Inbox -- "props: selected ticket, its category and platform, replyDraft, notice" --> TicketDetail
  TicketDetail -- "props: ticket fields" --> Sections

  Inbox -. "convex: useCreateReply → replies.create (sets status done, completedAt)<br/>useCreateIssue → tickets.createIssue" .-> Convex
  TicketDetail -. "convex: useMarkRead → tickets.markRead" .-> Convex

  Convex -- "convex: useCategories → categories.getAll<br/>categories" --> CategorySettings
  Convex -- "convex: useCategories → categories.getAll<br/>categories → filter options, badges, bug count" --> Inbox
  Inbox -- "props: categories" --> Toolbar
  Inbox -- "props: categories" --> TicketList
  CategorySettings -- "props: category, onToggle" --> CategoryRow
  CategorySettings -- "props: categories, onAdd, onClose" --> AddCategoryModal
  CategorySettings -. "convex: useCreateCategory → categories.create<br/>useToggleCategory → categories.toggle" .-> Convex

  classDef page fill:#DBEAFE,stroke:#1D4ED8,color:#1E3A8A
  classDef layout fill:#EDE9FE,stroke:#6D28D9,color:#4C1D95
  classDef component fill:#DCFCE7,stroke:#15803D,color:#14532D
  classDef store fill:#FFEDD5,stroke:#C2410C,color:#7C2D12
  classDef mock fill:#F3F4F6,stroke:#4B5563,color:#1F2937,stroke-dasharray:4 3
  classDef convex fill:#CCFBF1,stroke:#0F766E,color:#134E4A
  classDef server fill:#FEF9C3,stroke:#A16207,color:#713F12
```

All data comes from the Convex database; no mock data is left. `AdminLayout` is a server
component and cannot use hooks, so it passes no data down: `AppShell` reads the admin
(`useCurrentAdmin`, for the top bar's avatar) and `SideMenu` reads the admin and the workspace
(`useCurrentWorkspace`, `lib/workspaces/useCurrentWorkspace.ts`, which wraps
`workspaces.getCurrent`) themselves. Until they have loaded, the menu leaves out the workspace
item and the user block, and the top bar leaves out the avatar. `useTickets` (`lib/tickets/use-tickets.ts`) wraps
`useQuery(api.tickets.getAll)`, which returns the current admin's workspace's tickets (through the
workspace's platforms, as a ticket has no `workspaceId` of its own) with their sender, attachments
and replies joined in. Its type, `ConvexTicket` in `lib/types.ts`, is derived from that query's
return type. `SideMenu` (unread counts) and `Inbox` both call `useTickets`; the Convex client
shares one live subscription between them, so opening a ticket updates the menu count at once.
While the tickets load, `Inbox` shows "Indlæser…" and `SideMenu` counts an empty list.

Login uses Convex Auth with email sign-in links (magic links, sent through Resend; see
`convex/auth.ts`). The login lives in two cookies: a short-lived access token and a refresh token
that is `httpOnly`, so browser JavaScript cannot read it. Only the Next.js server touches the
refresh token, through the three routes in `app/auth/`, which `lib/serverAuth.ts` sets up with
`setupConvexAuthServer`: `/auth/signin` passes a sign-in to Convex (only
`signInWithEmailMagicLink` is allowed) and sets the cookies, `/auth/refresh` renews them and
`/auth/signout` clears them. The menu's "Log ud" button (`UserBlock`) calls `signOut()`
(`lib/auth/sign-out.ts`), which posts to `/auth/signout` and then loads `/logged-out` as a full
page, so the browser's Convex client drops the old login too. `proxy.ts` reads the cookies before each page, asks Convex whether
the login is valid and renews a token that is about to expire. `ConvexAuthNextjsServerProvider`
hands the access token to the browser's Convex client, which sends it with every query and
mutation; the cookies are marked `Secure` only in production builds.

Only invited addresses can log in, and only they get a sign-in email: `auth.sendEmailMagicLink`
looks the address up in `adminUsers` first and, for anyone else, sends nothing but gives the same
answer, so the login form does not reveal who is an admin. An invite is an `adminUsers` row with the person's `email`
(lowercase), created by the owners; the login itself is a row in `users`, the table Convex Auth
owns. On the first sign-in, Convex Auth calls `users.createUser`, which inserts an empty `users`
row, and then, on every sign-in, `users.onSignIn`. That one looks up the login's email
(`components.authEmail.verifiedEmails.getPrimaryEmail`, as Convex Auth keeps the email in its
component, not in `users`), finds the admin user with it (index `by_email`) and, the first time,
stores the login's id as its `userId`. With no admin user for the address it throws a
`ConvexError`, which refuses the sign-in and undoes the new `users` row, so `SignInWithLink` shows
its error. From then on `getCurrentAdmin` (`convex/lib/currentAdmin.ts`) finds the logged-in admin:
`getAuthUserId` gives the login's id and the index `by_userId` the admin user. Every query that is
scoped to "the current admin's workspace" goes through it, so each admin sees only their own
workspace, and a visitor who is not logged in gets nothing.

Logging in takes two pages. On `/login`, `LoginForm` calls `auth.sendEmailMagicLink` through
`useSendEmailMagicLink`; Convex emails a link to `/sign-in-with-link?code=…` and answers with a
browser secret, which the hook keeps in `localStorage`. The answer is the same whether or not an
account exists; only a malformed address and too many requests give an error. The link works once,
for 10 minutes, and only in the browser that asked for it, since it needs that secret too. On
`/sign-in-with-link`, `SignInWithLink` passes the code to `useSignInWithEmailMagicLink`, which
sends code and secret to `/auth/signin`; on success the cookies are set and the page moves on to
`/` with `router.replace`. Its state (loading, complete, error) comes from the hook, and the
form's email, sent address and error message are `useState` in `LoginForm`.

Ticket changes are Convex mutations, each behind a small hook: `TicketDetail` calls
`tickets.markRead` (`useMarkRead`) when an unread ticket is opened; `Inbox` calls
`replies.create` (`useCreateReply`), which inserts the reply and sets the ticket's status to done
and `completedAt`, and `tickets.createIssue` (`useCreateIssue`), which sets `githubIssueCreated`
and moves an unfinished ticket to in progress. Both show their success notice only after the
mutation resolves, and a failure notice if it throws. All three only touch the logged-in admin's
own tickets: they go through `getAdminTicket` (`convex/lib/adminTicket.ts`), which finds the admin
with `getCurrentAdmin` and checks that the ticket's platform is in the admin's workspace, and
throws "Unknown ticket" otherwise (also when nobody is logged in). `replies.create` takes no admin
id from the browser: it records the logged-in admin as the reply's author. The key numbers are not stored anywhere: `Inbox` counts them on
every render with the pure `getKeyNumbers` (`lib/tickets/key-numbers.ts`) from all tickets, the
categories and the current time (`useNow`), never from the filtered list, so search and filters
do not change them; "done in the last 30 days" uses the `completedAt` that `replies.create` sets.
Search, filters, sort order, the open ticket, the reply draft and the notice are local
`useReducer` state in `Inbox` (`lib/inbox/state.ts`), flow down as props, and reset when the page
is hidden; the highlighted menu item comes from the URL (`usePathname`), not from any store.

Categories (spec 006) come from Convex through `useCategories`
(`lib/categories/use-categories.ts`), which wraps `useQuery(api.categories.getAll)`: the current
admin's workspace's categories (the `by_workspaceId` index). A ticket's `categoryId` is a category
`_id`; `Inbox` passes the categories to `Toolbar` (filter options, every category, on or off) and
to `TicketList`/`TicketRow` and `TicketDetail` (name, icon, colour). A ticket counts as a bug when
its category's icon is `bug`. `CategorySettings` changes the categories through two mutations:
`categories.create` (`useCreateCategory`), which adds a category switched on, and
`categories.toggle` (`useToggleCategory`), which flips `isEnabled` for one of the admin's own
categories. The dialog closes only once `create` has succeeded; a failed add or switch shows no
message. Blank and duplicate names (spaces and case ignored) are refused twice: by
`validateCategoryName` (`lib/categories/state.ts`) in `AddCategoryModal`, so the admin sees it at
once, and by `categories.create` on the server, which cannot be bypassed. The allowed icons and
colours are named validators, `categoryIcon` and `categoryColor`, exported from
`convex/schema.ts` and used by both the table and `create`. The on/off switch only records whether
the future AI may use a category; the inbox ignores it.

Platforms come from Convex through `usePlatforms` (`lib/platforms/use-platforms.ts`), which wraps
`useQuery(api.platforms.getAll)`; nothing changes them yet, so there are no platform mutations.
`platforms.getAll` returns only the current admin's workspace's platforms (the `by_workspaceId`
index), sorted by `sortOrder`. Who the current admin is is decided in one place,
`getCurrentAdmin` (`convex/lib/currentAdmin.ts`), which `adminUsers.getCurrent` uses too; it
returns the logged-in admin (see the login paragraphs above). A ticket's `platformId` is a platform `_id`.
`SideMenu` (and `SideMenuAtCurrentUrl`, to find the highlighted item) lists the platforms, links
them by `slug` and counts new tickets per platform `_id`; `Inbox` passes the platforms to
`TicketList`/`TicketRow` and `TicketDetail`/`ContextTable` (the name) and to the search, which
matches on the platform name. Both use an empty list while the platforms load. On
`/platforms/[platform]`, `PlatformInbox` finds the platform by slug with `getPlatformBySlug`
(`lib/platforms/lookup.ts`) and passes its `_id` to `Inbox`, which filters the tickets right after
`useTickets` (no separate query: the side menu reads the same tickets anyway), so the list, the
filter counts, the key numbers, search and the open ticket all cover that platform only. The side menu's platform icons are still chosen by slug in
`SideMenu.tsx`; a platform without a designed icon gets the GEOtracking one.

Unclear in the code:

- There is no way to invite someone from the app yet: an admin user (with `email`) is added in
  the Convex dashboard or by the seed, and no invite email is sent.
- `tickets.create` (for the future feedback widget) does not check a login, as the widget's
  senders are not admins; it only checks that the sender and the platform are in the same
  workspace.
- `categoriesReducer` in `lib/categories/state.ts` is no longer used by the app, only by its
  tests. The old hand-written `Ticket` type in `lib/types.ts` is only used by `StatusBadge`, for
  the type of a status.
- The platform pages still show the key numbers, for that platform's tickets; the design replaces
  them with priority cards there, which are not built yet.

</details>
