import { useState, useEffect } from "react";

const inspirationalQuotes = [
  "Progress is earned daily. Not promised.",
  "Every rep writes your story. What are you building?",
  "This is where legacies are built.",
  "The work you put in today becomes tomorrow's results.",
  "Champions are made in the moments no one sees.",
  "Your only competition is who you were yesterday.",
];

export function PortalFooter() {
  const [quote, setQuote] = useState(inspirationalQuotes[0]);

  useEffect(() => {
    // Set a random quote on mount
    const randomIndex = Math.floor(Math.random() * inspirationalQuotes.length);
    setQuote(inspirationalQuotes[randomIndex]);
  }, []);

  return (
    <footer className="py-6 px-4 text-center border-t border-border/50 mt-auto">
      <p className="text-sm text-muted-foreground italic">
        "{quote}"
      </p>
    </footer>
  );
}
