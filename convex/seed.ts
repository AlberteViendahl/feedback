import { v } from "convex/values";
import { internalMutation } from "./_generated/server";

export const seedDatabase = internalMutation({
    args: { },
    handler: async(ctx, args) => {

        // ---------------- workspace data ------------------------
        const workspaceExists = await ctx.db.query("workspaces").first();
        if (workspaceExists) {
            return { seeded: false, reason: "Workspace already exists :^)" }
        }
        const sampleWorkspaces = [
            { name: "Organic Growth" },
            { name: "The Keep Company" },
            { name: "Flåklypa Verksted" }
        ]

        const workspaceIds = [];
        for (const workspace of sampleWorkspaces){
            const workspaceId = await ctx.db.insert("workspaces", workspace);
            workspaceIds.push(workspaceId);
        }

        // ---------------- admin user data ------------------------
        const adminUsersExists = await ctx.db.query("adminUsers").first();
        if (adminUsersExists){
            return { seeded: false, reason: "Admin users already exist" }
        }
        const sampleAdminUsers = [
            { workspaceId: workspaceIds[0], name: "Oskar", role: "admin", email: "oskar.heming.jenssen@gmail.com" },
        ];

        const adminUserIds = [];
        for (const adminUser of sampleAdminUsers){
            const adminUserId = await ctx.db.insert("adminUsers", adminUser);
            adminUserIds.push(adminUserId);
        }

        // ---------------- categories data ------------------------
        const categoriesExists = await ctx.db.query("categories").first();
        if (categoriesExists){
            return { seeded: false, reason: "Categories already exist" }
        }
        const sampleCategories = [
            // Organic Growth categories
            { workspaceId: workspaceIds[0], name: "Bug", icon: "bug", color: "red", isEnabled: true },
            { workspaceId: workspaceIds[0], name: "General", icon: "lightbulb", color: "blue", isEnabled: true },
            { workspaceId: workspaceIds[0], name: "Future", icon: "progress", color: "green", isEnabled: true },
            // The Keep Company categories
            { workspaceId: workspaceIds[1], name: "Bug", icon: "bug", color: "red", isEnabled: true },
            { workspaceId: workspaceIds[1], name: "Idea", icon: "lightbulb", color: "purple", isEnabled: true },
            { workspaceId: workspaceIds[1], name: "Feedback", icon: "message", color: "teal", isEnabled: true },
        ] as const; // Icons and colors must be exact values; without as const, TypeScript sees them as plain strings and complains.

        const categoryIds = [];
        for (const category of sampleCategories){
            const categoryId = await ctx.db.insert("categories", category);
            categoryIds.push(categoryId);
        }

        // ---------------- sender data ------------------------
        const sendersExists = await ctx.db.query("senders").first();
        if (sendersExists){
            return { seeded: false, reason: "Senders already exist" }
        }
        const sampleSenders = [
            { workspaceId: workspaceIds[1], name: "Oskar", email: "oskar@keepcompany.com", userId: "1001", company: "The Keep Company", plan: "" },
            { workspaceId: workspaceIds[1], name: "Alberte", email: "alberte@keepcompany.com", userId: "1002", company: "The Keep Company" },
            { workspaceId: workspaceIds[0], name: "Petter", email: "petter@organicgrowth.com", userId: "2001", company: "Organic Growth" },
            { workspaceId: workspaceIds[1], name: "Nilma", email: "nilma@keepcompany.com", userId: "1003", company: "The Keep Company" },
            { workspaceId: workspaceIds[0], name: "August", email: "august@organicgrowth.com", userId: "2002", company: "Organic Growth" },
            // Flåklypa Verksted senders
            { workspaceId: workspaceIds[2], name: "Reodor Felgen", email: "reodor@flaklypa.no", userId: "3001", company: "Flåklypa Verksted" },
            { workspaceId: workspaceIds[2], name: "Solan Gundersen", email: "solan@flaklypa.no", userId: "3002", company: "Flåklypa Verksted" },
            { workspaceId: workspaceIds[2], name: "Ludvig", email: "ludvig@flaklypa.no", userId: "3003", company: "Flåklypa Verksted" },
            { workspaceId: workspaceIds[2], name: "Rudolf Blodstrupmoen", email: "rudolf@blodstrupmoen.no", userId: "3004", company: "Flåklypa Verksted" },
            { workspaceId: workspaceIds[2], name: "Mysil Bergsprekken", email: "mysil@flaklypa.no", userId: "3005", company: "Flåklypa Verksted" },
            { workspaceId: workspaceIds[2], name: "Ben Redic Fy Fazan", email: "ben.redic@flaklypa.no", userId: "3006", company: "Flåklypa Verksted" },
        ];

        const senderIds = [];
        for (const sender of sampleSenders){
            const senderId = await ctx.db.insert("senders", sender);
            senderIds.push(senderId);
        }

        // ---------------- platform data ------------------------
        const platformsExists = await ctx.db.query("platforms").first();
        if (platformsExists){
            return { seeded: false, reason: "Platforms already exist" }
        }
        const samplePlatforms = [
            // Organic Growth platforms
            { workspaceId: workspaceIds[0], name: "GEOtracking", slug: "geotracking", sortOrder: 1 },
            { workspaceId: workspaceIds[0], name: "SimpleSERP", slug: "simpleserp", sortOrder: 2 },
            // The Keep Company platforms
            { workspaceId: workspaceIds[1], name: "Proper-tee", slug: "propert", sortOrder: 1 },
            { workspaceId: workspaceIds[1], name: "Keeping Track", slug: "keeping-track", sortOrder: 2 },
            { workspaceId: workspaceIds[1], name: "Bachelor", slug: "bachelor", sortOrder: 3 },
            // Flåklypa Verksted platform
            { workspaceId: workspaceIds[2], name: "Il Tempo Gigante", slug: "il-tempo-gigante", sortOrder: 1 },
        ];

        const platformIds = [];
        for (const platform of samplePlatforms){
            const platformId = await ctx.db.insert("platforms", platform);
            platformIds.push(platformId);
        }

        // ---------------- ticket data ------------------------
        const ticketsExists = await ctx.db.query("tickets").first();
        if (ticketsExists){
            return { seeded: false, reason: "Tickets already exist" }
        }
        const sampleTickets = [
            { number: 1, platformId: platformIds[0], categoryId: categoryIds[0], senderId: senderIds[2], description: "Grafen på forsiden indlæser ikke, når jeg skifter periode.", status: "open", isRead: false, githubIssueCreated: false, pageUrl: "https://app.geotracking.dk/dashboard", browser: "Chrome 131", os: "macOS 15", screenWidth: 1440, screenHeight: 900 },
            { number: 2, platformId: platformIds[0], categoryId: categoryIds[1], senderId: senderIds[4], description: "Det ville være rart at kunne eksportere rapporten som PDF.", status: "open", isRead: true, githubIssueCreated: false, pageUrl: "https://app.geotracking.dk/reports", browser: "Firefox 133", os: "Windows 11", screenWidth: 1920, screenHeight: 1080 },
            { number: 3, platformId: platformIds[1], categoryId: categoryIds[2], senderId: senderIds[2], description: "Planlægger I at understøtte flere sprog i fremtiden?", status: "in_progress", isRead: true, githubIssueCreated: true, pageUrl: "https://app.simpleserp.dk/settings", browser: "Safari 18", os: "macOS 15", screenWidth: 1512, screenHeight: 982 },
            { number: 4, platformId: platformIds[1], categoryId: categoryIds[0], senderId: senderIds[4], description: "Knappen 'Gem' gør ingenting på indstillingssiden.", status: "done", isRead: true, githubIssueCreated: true, completedAt: Date.now(), pageUrl: "https://app.simpleserp.dk/settings", browser: "Edge 131", os: "Windows 11", screenWidth: 1366, screenHeight: 768 },
            { number: 5, platformId: platformIds[1], senderId: senderIds[2], description: "Søgefeltet finder ikke søgeord med æ, ø og å.", status: "open", isRead: false, githubIssueCreated: false, pageUrl: "https://app.simpleserp.dk/keywords", browser: "Chrome 131", os: "Windows 10", screenWidth: 1920, screenHeight: 1080 },
            { number: 6, platformId: platformIds[2], categoryId: categoryIds[3], senderId: senderIds[0], description: "Appen lukker ned, når jeg uploader et billede.", status: "open", isRead: false, githubIssueCreated: false, pageUrl: "https://keepcompany.dk/upload", browser: "Safari 18", os: "iOS 18", screenWidth: 390, screenHeight: 844 },
            { number: 7, platformId: platformIds[3], categoryId: categoryIds[4], senderId: senderIds[1], description: "Kunne man få mørk tilstand i appen?", status: "in_progress", isRead: true, githubIssueCreated: false, pageUrl: "https://keepcompany.dk/profile", browser: "Chrome 131", os: "Android 15", screenWidth: 412, screenHeight: 915 },
            { number: 8, platformId: platformIds[4], categoryId: categoryIds[5], senderId: senderIds[3], description: "Rigtig god opdatering, det hele føles meget hurtigere nu!", status: "done", isRead: true, githubIssueCreated: false, completedAt: Date.now(), pageUrl: "https://keepcompany.dk/home", browser: "Firefox 133", os: "macOS 15", screenWidth: 1440, screenHeight: 900 },
            { number: 9, platformId: platformIds[2], categoryId: categoryIds[3], senderId: senderIds[1], description: "Jeg bliver logget ud hver gang jeg skifter fane.", status: "open", isRead: true, githubIssueCreated: true, pageUrl: "https://keepcompany.dk/account", browser: "Edge 131", os: "Windows 11", screenWidth: 1536, screenHeight: 864 },
            { number: 10, platformId: platformIds[3], categoryId: categoryIds[4], senderId: senderIds[0], description: "Det ville være smart med notifikationer, når nogen svarer.", status: "open", isRead: false, githubIssueCreated: false, pageUrl: "https://keepcompany.dk/messages", browser: "Safari 18", os: "iOS 18", screenWidth: 393, screenHeight: 852 },
            // Flåklypa Verksted tickets
            { number: 11, platformId: platformIds[5], senderId: senderIds[5], description: "Turbinen i Il Tempo Gigante viser forkert omdrejningstal på instrumentbrættet.", status: "open", isRead: false, githubIssueCreated: false, pageUrl: "https://iltempogigante.no/instrumenter", browser: "Firefox 133", os: "Linux", screenWidth: 1280, screenHeight: 800 },
            { number: 12, platformId: platformIds[5], senderId: senderIds[6], description: "Det ville være fantastisk med en knap, der viser vores placering i løbet live!", status: "open", isRead: true, githubIssueCreated: false, pageUrl: "https://iltempogigante.no/lob", browser: "Chrome 131", os: "Windows 11", screenWidth: 1920, screenHeight: 1080 },
            { number: 13, platformId: platformIds[5], senderId: senderIds[7], description: "Jeg tror, der vil ske en ulykke. Kan I tilføje en advarsel, før man trykker 'Start'?", status: "in_progress", isRead: true, githubIssueCreated: true, pageUrl: "https://iltempogigante.no/start", browser: "Safari 18", os: "macOS 15", screenWidth: 1440, screenHeight: 900 },
            { number: 14, platformId: platformIds[5], senderId: senderIds[8], description: "Min bil Brumm-Brumm vises ikke på resultatlisten. Det må være en fejl.", status: "open", isRead: false, githubIssueCreated: false, pageUrl: "https://iltempogigante.no/resultater", browser: "Edge 131", os: "Windows 11", screenWidth: 1536, screenHeight: 864 },
            { number: 15, platformId: platformIds[5], senderId: senderIds[9], description: "Kan jeg skifte navn på min profil? Jeg vil gerne være lidt mere anonym.", status: "done", isRead: true, githubIssueCreated: false, completedAt: Date.now(), pageUrl: "https://iltempogigante.no/profil", browser: "Chrome 131", os: "Android 15", screenWidth: 412, screenHeight: 915 },
            { number: 16, platformId: platformIds[5], senderId: senderIds[10], description: "Betalingssiden accepterer ikke min oliefond som betalingsmetode.", status: "open", isRead: false, githubIssueCreated: false, pageUrl: "https://iltempogigante.no/betaling", browser: "Safari 18", os: "iOS 18", screenWidth: 430, screenHeight: 932 },
        ] as const; // Status must be an exact value; without as const, TypeScript sees it as a plain string and complains.

        const ticketIds = [];
        for (const ticket of sampleTickets){
            const ticketId = await ctx.db.insert("tickets", ticket);
            ticketIds.push(ticketId);
        }

        return { 
            seeded: true, 
            workspaces: workspaceIds.length,
            adminUsers: adminUserIds.length, 
            categories: categoryIds.length, 
            senders: senderIds.length, 
            platforms: platformIds.length, 
            tickets: ticketIds.length 
        }
    },
})

export const seedAttachments = internalMutation({
    args: {},
    handler: async (ctx) => {
        if (await ctx.db.query("attachments").first()) {
            return { seeded: false, reason: "Attachments already exist" };
        }
        const ticket = await ctx.db.query("tickets").first();
        if (!ticket) throw new Error("Run seed:seedDatabase first");

        // A tiny real image file, written as text: an SVG is just XML.
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="#DBEAFE"/><text x="200" y="150" text-anchor="middle" font-size="24">Skærmbillede</text></svg>`;
        const blob = new Blob([svg], { type: "image/svg+xml" });
        const storageId = await ctx.storage.store(blob);

        await ctx.db.insert("attachments", {
            ticketId: ticket._id,
            storageId,
            kind: "image",
            fileName: "skaermbillede.svg",
            sizeBytes: blob.size,
        });
        return { seeded: true };
    },
});
// Deletes every row in every table, so seedDatabase can run fresh. Development data only.
export const clearDatabase = internalMutation({
    args: {},
    handler: async (ctx) => {
        // Attachments point to files in storage, so the files are deleted too.
        for (const attachment of await ctx.db.query("attachments").collect()) {
            await ctx.storage.delete(attachment.storageId);
        }

        const tables = [
            "replies",
            "attachments",
            "tickets",
            "senders",
            "categories",
            "platforms",
            "adminUsers",
            "workspaces",
        ] as const;

        const deleted: Record<string, number> = {};
        for (const table of tables) {
            const rows = await ctx.db.query(table).collect();
            for (const row of rows) {
                await ctx.db.delete(table, row._id);
            }
            deleted[table] = rows.length;
        }
        return { cleared: true, deleted };
    },
});

// Adds many more tickets to the data that is already there, spread over every platform, for
// testing with a full inbox. Run seedDatabase first. Can be run again to add more:
//   npx convex run seed:seedMoreTickets '{"count": 200}'
export const seedMoreTickets = internalMutation({
    args: { count: v.optional(v.number()) },
    handler: async (ctx, args) => {
        const count = args.count ?? 50;
        const platforms = await ctx.db.query("platforms").collect();
        if (platforms.length === 0) throw new Error("Run seed:seedDatabase first");

        const descriptions = [
            "Siden indlæser meget langsomt i dag.",
            "Jeg kan ikke logge ind med min nye adgangskode.",
            "Eksport til CSV giver en tom fil.",
            "Grafen viser forkerte tal for sidste uge.",
            "Kunne I tilføje et mørkt tema?",
            "Knappen 'Gem' reagerer ikke på mobil.",
            "Det ville være fedt med notifikationer på e-mail.",
            "Teksten bliver skåret af på små skærme.",
            "Filteret nulstilles, når jeg skifter side.",
            "Tak for den nye opdatering, den er super!",
            "Billeder bliver ikke vist i rapporten.",
            "Kan man dele et dashboard med en kollega?",
        ];
        const statuses = ["open", "open", "in_progress", "done"] as const;
        const browsers = ["Chrome 131", "Firefox 133", "Safari 18", "Edge 131"];
        const systems = ["macOS 15", "Windows 11", "iOS 18", "Android 15"];

        // The new tickets continue after the highest number so far.
        const newest = await ctx.db.query("tickets").order("desc").first();
        let number = newest?.number ?? 0;

        const ticketIds = [];
        for (let i = 0; i < count; i++) {
            // Take turns over the platforms, so every platform gets about as many tickets.
            const platform = platforms[i % platforms.length];

            // A sender and a category from the platform's own workspace.
            const senders = await ctx.db
                .query("senders")
                .withIndex("by_workspaceId_and_userId", (q) => q.eq("workspaceId", platform.workspaceId))
                .collect();
            if (senders.length === 0) continue;
            const categories = await ctx.db
                .query("categories")
                .withIndex("by_workspaceId", (q) => q.eq("workspaceId", platform.workspaceId))
                .collect();

            const status = statuses[i % statuses.length];
            number += 1;
            const ticketId = await ctx.db.insert("tickets", {
                number,
                platformId: platform._id,
                senderId: senders[i % senders.length]._id,
                // Every fifth ticket is left unsorted, as if the AI hasn't sorted it yet.
                categoryId: categories.length > 0 && i % 5 !== 0 ? categories[i % categories.length]._id : undefined,
                description: descriptions[i % descriptions.length],
                status,
                isRead: status !== "open" || i % 2 === 0,
                githubIssueCreated: status === "in_progress",
                completedAt: status === "done" ? Date.now() - (i % 30) * 24 * 60 * 60 * 1000 : undefined,
                pageUrl: `https://${platform.slug}.example.com/side-${i % 7}`,
                browser: browsers[i % browsers.length],
                os: systems[i % systems.length],
                screenWidth: i % 2 === 0 ? 1440 : 390,
                screenHeight: i % 2 === 0 ? 900 : 844,
            });
            ticketIds.push(ticketId);
        }

        return { added: ticketIds.length, platforms: platforms.length };
    },
});
