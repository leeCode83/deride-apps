export default function Footer() {
    return (
        <footer className="border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-black py-6">
            <div className="container mx-auto flex flex-col items-center justify-between gap-4 px-4 md:flex-row">
                <p className="text-center text-sm leading-loose text-neutral-500 dark:text-neutral-400 md:text-left">
                    &copy; 2024 Deride Inc. All rights reserved.
                </p>
            </div>
        </footer>
    );
}
