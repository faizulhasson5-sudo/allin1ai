import Link from "next/link";
import { Zap } from "lucide-react";

const toolLinks = [
  { name: "Image to Text", href: "/image-to-text" },
  { name: "PDF to Text", href: "/pdf-to-text" },
  { name: "PDF to Word", href: "/pdf-to-word" },
  { name: "QR Code Generator", href: "/qr-code-generator" },
  { name: "Merge PDF", href: "/merge-pdf" },
];

const resourceLinks = [
  { name: "All Tools", href: "/#tools" },
  { name: "OCR Tools", href: "/image-to-text" },
  { name: "PDF Tools", href: "/pdf-to-text" },
  { name: "Image Tools", href: "/invert-image" },
];

const legalLinks = [
  { name: "Privacy Policy", href: "#" },
  { name: "Terms of Service", href: "#" },
  { name: "Contact", href: "#" },
];

export default function Footer() {
  return (
    <footer className="border-t border-border bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 py-12 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg tool-gradient text-white">
                <Zap className="h-4 w-4" />
              </div>
              <span className="text-lg font-bold">
                <span className="tool-gradient-text">AllInOne</span>
                <span className="text-foreground">AI</span>
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Free online AI-powered tools for image to text conversion, PDF processing, QR codes, and more. 
              No registration required.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground">Tools</h3>
            <ul className="mt-4 space-y-3">
              {toolLinks.map((link) => (
                <li key={link.name}>
                  <Link href={link.href} className="text-sm text-muted hover:text-foreground transition-colors">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground">Resources</h3>
            <ul className="mt-4 space-y-3">
              {resourceLinks.map((link) => (
                <li key={link.name}>
                  <Link href={link.href} className="text-sm text-muted hover:text-foreground transition-colors">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground">Legal</h3>
            <ul className="mt-4 space-y-3">
              {legalLinks.map((link) => (
                <li key={link.name}>
                  <Link href={link.href} className="text-sm text-muted hover:text-foreground transition-colors">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-border py-6">
          <p className="text-center text-xs text-muted">
            &copy; {new Date().getFullYear()} AllInOneAI. All rights reserved. Your files are processed locally and never stored.
          </p>
        </div>
      </div>
    </footer>
  );
}
