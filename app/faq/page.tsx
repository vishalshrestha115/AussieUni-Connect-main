export default function FAQPage() {
    const faqs = [
        {
            q: "What is AU Stuverse?",
            a: "A community hub for international students in Australia to connect, share experiences, find accommodation, jobs and resources.",
        },
        { q: "Is it free to join?", a: "Yes. Creating an account and using the core features is free." },
        {
            q: "How do I create a post?",
            a: "Sign in, go to the Feed page and use the composer box to share text and optionally an image.",
        },
        {
            q: "Which cities are covered?",
            a: "Major study destinations including Melbourne, Sydney, Brisbane, Adelaide, Perth, Canberra, Gold Coast, Hobart and more.",
        },
        {
            q: "Do you verify accommodation listings?",
            a: "At this stage listings are community-driven. Always exercise caution and verify details independently.",
        },
        {
            q: "How is my data stored?",
            a: "User authentication and storage are handled securely via our backend services (e.g. Supabase).",
        },
    ]
    return (
        <div className="space-y-8 max-w-3xl mx-auto">
            <div className="space-y-2 text-center">
                <h1 className="text-3xl font-bold">Frequently Asked Questions</h1>
                <p className="text-muted-foreground">
                    Answers to common questions about using AU Stuverse.
                </p>
            </div>
            <div className="space-y-6">
                {faqs.map((f, i) => (
                    <div key={i} className="border rounded-lg p-4 bg-background">
                        <h2 className="font-semibold mb-2">{f.q}</h2>
                        <p className="text-sm text-muted-foreground leading-relaxed">{f.a}</p>
                    </div>
                ))}
            </div>
        </div>
    )
}
