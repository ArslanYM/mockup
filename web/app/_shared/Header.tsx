"use client";

import Link from "next/link";
import Image from "next/image";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  SignedIn,
  SignedOut,
  SignInButton,
  UserAvatar,
  UserButton,
} from "@clerk/nextjs";
import { ModeToggle } from "@/components/theme/mode-toggle";

interface HeaderProps {
  logoSrc?: string;
  logoAlt?: string;
  logoText?: string;
  logoLinkHref?: string;
  navigation?: { name: string; href: string }[];
  loginHref?: string;
  loginText?: string;
  getStartedHref?: string;
  getStartedText?: string;
}

export function Header({
  logoSrc,
  logoAlt,
  logoLinkHref,
  navigation,
  loginHref,
  loginText,
  getStartedHref,
  getStartedText,
}: HeaderProps) {
  const defaultLogoSrc = "/logo.png";
  const defaultLogoAlt = "Mockup Arrow Logo";
  const defaultLogoLinkHref = "/";
  const defaultNavigation = [
    { name: "Home", href: "/#" },
    { name: "Pricing", href: "/pricing" },
    { name: "Features", href: "/#features" },
    { name: "Contact", href: "/#contact" },
  ];
  const defaultLoginHref = "/login";
  const defaultLoginText = "Log in";
  const defaultGetStartedHref = "/get-started";
  const defaultGetStartedText = "Get started";

  const currentLogoSrc = logoSrc ?? defaultLogoSrc;
  const currentLogoAlt = logoAlt ?? defaultLogoAlt;
  const currentLogoLinkHref = logoLinkHref ?? defaultLogoLinkHref;
  const currentNavigation = navigation ?? defaultNavigation;
  const currentLoginHref = loginHref ?? defaultLoginHref;
  const currentLoginText = loginText ?? defaultLoginText;
  const currentGetStartedHref = getStartedHref ?? defaultGetStartedHref;
  const currentGetStartedText = getStartedText ?? defaultGetStartedText;

  return (
    <header className="border-b bg-background">
      <nav className="container mx-auto flex h-16 items-center justify-between px-4">
        <a href={currentLogoLinkHref} className="flex items-center gap-2">
          <Image
            src={currentLogoSrc}
            alt={currentLogoAlt}
            width={32}
            height={32}
            className="size-8 dark:invert"
          />
          <span className="mr-6 text-xl font-semibold">{"Mockup"}</span>
        </a>
        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 md:flex">
          {currentNavigation.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.name}
            </Link>
          ))}
        </div>
        <div className="hidden items-center gap-4 md:flex">
          <ModeToggle />
          <SignedIn>
            <UserButton />
          </SignedIn>
          <SignedOut>
            <Button variant="outline" className="rounded-full shadow-sm" asChild>
              <SignInButton mode="modal">Log in</SignInButton>
            </Button>
            <Button className="rounded-full shadow-sm bg-blue-600 hover:bg-blue-700" asChild>
              <SignInButton mode="modal">Get Started</SignInButton>
            </Button>
          </SignedOut>
        </div>
        {/* Mobile Navigation */}
        <Sheet>
          <SheetTrigger asChild className="md:hidden">
            <Button variant="ghost" size="icon" className="active:scale-95 transition-transform">
              <Menu className="size-6" />
              <span className="sr-only">Toggle menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="flex flex-col border-l border-neutral-200 dark:border-neutral-800 bg-white/90 dark:bg-black/90 backdrop-blur-xl w-[300px]">
            <div className="mt-8 flex flex-col gap-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xl font-bold">Menu</span>
                <ModeToggle />
              </div>
              <div className="flex flex-col gap-4">
                {currentNavigation.map((item) => (
                  <Link
                    key={item.name}
                    href={item.href}
                    className="text-lg font-medium text-neutral-600 dark:text-neutral-300 transition-colors hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    {item.name}
                  </Link>
                ))}
              </div>
              <hr className="my-4 border-neutral-200 dark:border-neutral-800" />
              <div className="flex flex-col gap-3">
                <SignedIn>
                  <div className="flex items-center gap-3 p-2 bg-neutral-100 dark:bg-neutral-900 rounded-xl">
                    <UserButton />
                    <span className="text-sm font-medium">My Account</span>
                  </div>
                </SignedIn>
                <SignedOut>
                  <Button variant="outline" className="w-full justify-center rounded-xl h-12" asChild>
                    <SignInButton mode="modal">Log in</SignInButton>
                  </Button>
                  <Button className="w-full justify-center rounded-xl h-12 bg-blue-600 hover:bg-blue-700" asChild>
                    <SignInButton mode="modal">Get Started</SignInButton>
                  </Button>
                </SignedOut>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </nav>
    </header>
  );
}
