export function Footer({
    label = "UniSwap - A campus marketplace for students by students.",
}:{
    label?: string;
}) {
    return (
        <footer className = "mt-auto border-t border-border bg-background">
            <div className = "mx-auto max-w-7xl px-4 py-6 text-center text-xs text-muted-foreground md:px-6">
                {label}
            </div>
        </footer>
    );
}