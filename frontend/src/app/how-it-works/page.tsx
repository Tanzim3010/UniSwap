import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Check,
  CircleUserRound,
  ClipboardList,
  HandCoins,
  Handshake,
  ListChecks,
  LockKeyhole,
  MailCheck,
  MessageSquareText,
  PackageCheck,
  Pencil,
  Search,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Users,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { getCurrentUser } from "@/lib/session-server";

export const instant = false;

const steps: {
  number: string;
  title: string;
  description: string;
  icon: LucideIcon;
}[] = [
  {
    number: "01",
    title: "Create your account",
    description:
      "Register with your AIUB student email and choose a display name and password.",
    icon: CircleUserRound,
  },
  {
    number: "02",
    title: "Verify your email",
    description:
      "Use the verification token sent to your inbox to activate your account.",
    icon: MailCheck,
  },
  {
    number: "03",
    title: "Log in",
    description:
      "Once verified, sign in to make offers and create or manage listings.",
    icon: LockKeyhole,
  },
];

const buyerSteps = [
  {
    title: "Browse categories",
    description:
      "Start with a category to narrow the marketplace to the kind of campus item you need.",
    icon: BookOpen,
  },
  {
    title: "Search and compare",
    description:
      "Search listing titles and descriptions, then filter by category, condition, or price.",
    icon: Search,
  },
  {
    title: "Review the listing",
    description:
      "Check the photos, condition, price, description, seller, and suggested meetup location.",
    icon: ClipboardList,
  },
  {
    title: "Make an offer",
    description:
      "Send the seller an optional price and message. The seller can accept or reject a pending offer.",
    icon: HandCoins,
  },
];

const sellerSteps = [
  {
    title: "Create a listing",
    description:
      "Add a title, description, price, condition, category, photos, and an optional location.",
    icon: Tag,
  },
  {
    title: "Keep it up to date",
    description:
      "Edit your listing details while you are the listing owner.",
    icon: Pencil,
  },
  {
    title: "Review incoming offers",
    description:
      "Check the offers made on your listing and their optional price and message.",
    icon: MessageSquareText,
  },
  {
    title: "Choose what happens next",
    description:
      "Accept an available pending offer to reserve the listing, or reject the offer.",
    icon: ListChecks,
  },
];

const accountFeatures = [
  {
    title: "Profile",
    description: "View your account details and update your display name.",
    icon: CircleUserRound,
  },
  {
    title: "Your listings",
    description: "Create, review, edit, and remove listings you own.",
    icon: Tag,
  },
  {
    title: "Your offers",
    description: "Review the offers you have sent as a buyer.",
    icon: HandCoins,
  },
  {
    title: "Your transactions",
    description: "See transactions where you are the buyer or seller.",
    icon: ClipboardList,
  },
];

function StepCard({
  icon: Icon,
  title,
  description,
  number,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  number?: string;
}) {
  return (
    <article className="rounded-lg border border-border bg-card p-5">
      <div className="flex items-start justify-between gap-4">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-accent text-accent-foreground">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        {number && (
          <span className="font-serif text-sm font-bold text-muted-foreground">
            {number}
          </span>
        )}
      </div>
      <h3 className="mt-4 font-serif text-lg font-bold text-foreground">
        {title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
    </article>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="max-w-2xl">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
        {eyebrow}
      </p>
      <h2 className="mt-2 font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
        {title}
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
        {description}
      </p>
    </div>
  );
}

export default async function HowItWorksPage() {
  const user = await getCurrentUser();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar user={user} />

      <main className="flex-1">
        <section className="border-b border-border bg-card">
          <div className="mx-auto grid max-w-6xl items-center gap-9 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
                <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                A campus marketplace made for AIUB
              </span>
              <h1 className="mt-5 font-serif text-4xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl">
                How UniSwap works
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Find useful things from fellow students, make an offer, and
                arrange a campus handoff. Or post what you no longer need and
                manage offers from one place.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href="/listings"
                  className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
                >
                  Browse Listings
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/listings/new"
                  className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  Post a Listing
                </Link>
              </div>
              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 border-t border-border pt-5 text-xs text-muted-foreground sm:text-sm">
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
                  AIUB student email verification
                </span>
                <span className="inline-flex items-center gap-2">
                  <Handshake className="h-4 w-4 text-primary" aria-hidden="true" />
                  Arrange handoffs directly
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-background shadow-sm">
                <Image
                  src="/hero-campus.jpg"
                  alt="Campus essentials ready to be shared between students"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 480px"
                  className="object-cover"
                />
                <div className="absolute inset-x-3 bottom-3 rounded-lg border border-white/30 bg-card/95 p-3 shadow-sm backdrop-blur sm:inset-x-4 sm:bottom-4 sm:p-4">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-foreground sm:text-sm">
                        From listing to handoff
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground sm:text-xs">
                        Browse · offer · reserve · complete
                      </p>
                    </div>
                    <ArrowRight
                      className="ml-auto h-4 w-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14">
          <SectionHeading
            eyebrow="01 · Getting started"
            title="A verified account gets you started"
            description="Registration, email verification, and login keep marketplace actions tied to an active student account."
          />
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {steps.map((step) => (
              <StepCard key={step.number} {...step} />
            ))}
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            New to UniSwap?{" "}
            <Link
              href="/register"
              className="font-semibold text-primary underline-offset-4 hover:underline"
            >
              Create an account
            </Link>
            .
          </p>
        </section>

        <section className="border-y border-border bg-card">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14">
            <SectionHeading
              eyebrow="02 · Buyer workflow"
              title="Find it, check the details, make an offer"
              description="Use the marketplace to find active listings and contact the seller with an offer."
            />
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {buyerSteps.map((step, index) => (
                <StepCard
                  key={step.title}
                  number={`0${index + 1}`}
                  {...step}
                />
              ))}
            </div>
            <Link
              href="/categories"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              Explore categories
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14">
          <SectionHeading
            eyebrow="03 · Seller workflow"
            title="Post an item and choose an offer"
            description="Sellers control their listings and decide which pending offer, if any, to accept."
          />
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {sellerSteps.map((step, index) => (
              <StepCard
                key={step.title}
                number={`0${index + 1}`}
                {...step}
              />
            ))}
          </div>
        </section>

        <section className="border-y border-border bg-card">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14">
            <SectionHeading
              eyebrow="04 · Transaction workflow"
              title="Agree on the handoff, then update the status"
              description="Accepting an offer reserves the listing. UniSwap does not process payments or arrange delivery; buyers and sellers coordinate the campus handoff themselves."
            />
            <div className="mt-7 grid gap-3 md:grid-cols-[1fr_auto_1fr_auto_1fr] md:items-stretch">
              <div className="rounded-lg border border-border bg-background p-5">
                <span className="inline-flex rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                  Active
                </span>
                <h3 className="mt-3 font-serif text-lg font-bold">
                  Listing is available
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Buyers can review it and submit an offer.
                </p>
              </div>
              <div className="hidden items-center justify-center text-muted-foreground md:flex">
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="rounded-lg border border-border bg-background p-5">
                <span className="inline-flex rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground">
                  Reserved
                </span>
                <h3 className="mt-3 font-serif text-lg font-bold">
                  Seller accepts
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  An accepted offer creates a reserved transaction. Arrange a
                  safe, public campus meetup directly.
                </p>
              </div>
              <div className="hidden items-center justify-center text-muted-foreground md:flex">
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="rounded-lg border border-border bg-background p-5">
                <span className="inline-flex rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                  Sold
                </span>
                <h3 className="mt-3 font-serif text-lg font-bold">
                  Seller completes
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  After the handoff, the seller marks the transaction complete
                  and the listing becomes sold.
                </p>
              </div>
            </div>
            <div className="mt-4 flex flex-col gap-3 rounded-lg border border-border bg-background p-4 sm:flex-row sm:items-start">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <X className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-sm font-semibold">Plans changed?</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  Either participant can cancel a reserved transaction. The
                  listing returns to active if it has not otherwise been
                  removed.
                </p>
              </div>
            </div>
            <div className="mt-5 flex items-center gap-2 text-xs text-muted-foreground">
              <ArrowDown className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>
                The status sequence is{" "}
                <strong className="font-semibold text-foreground">
                  Active → Reserved → Sold
                </strong>
                ; cancellation returns a reserved listing to Active.
              </span>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14">
          <SectionHeading
            eyebrow="05 · Account management"
            title="Your account keeps the essentials together"
            description="Authenticated account features cover your profile, listings, offers, and transactions."
          />
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {accountFeatures.map((feature) => (
              <StepCard key={feature.title} {...feature} />
            ))}
          </div>
        </section>

        <section className="border-y border-border bg-card">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14">
            <SectionHeading
              eyebrow="06 · Reporting and administration"
              title="Reports and marketplace oversight"
              description="Signed-in users can report a listing or another user. Role-protected backend tools let administrators review reports and manage the marketplace."
            />
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <article className="rounded-lg border border-border bg-background p-5 sm:p-6">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-accent text-accent-foreground">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-serif text-lg font-bold">
                  For marketplace members
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Submit a report about a listing or user with a reason and
                  optional details. Reports are available for administrator
                  review.
                </p>
                <p className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <Check className="h-4 w-4 text-primary" aria-hidden="true" />
                  Reporting requires a signed-in account.
                </p>
              </article>
              <article className="rounded-lg border border-border bg-background p-5 sm:p-6">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-accent text-accent-foreground">
                  <Users className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-serif text-lg font-bold">
                  For administrators
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Admin-only backend operations support report review and
                  resolution, user activation or suspension, listing removal,
                  and category creation, updates, or deactivation.
                </p>
                <p className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <PackageCheck className="h-4 w-4 text-primary" aria-hidden="true" />
                  Marketplace statistics include users, listings, offers,
                  transactions, and total and pending reports.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="flex flex-col gap-6 rounded-xl border border-border bg-card p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                Make your next campus swap
              </p>
              <h2 className="mt-2 font-serif text-2xl font-bold tracking-tight sm:text-3xl">
                Ready to find something useful?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Browse what students have listed or share an item with the
                campus community.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/categories"
                className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
              >
                Browse Categories
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/listings/new"
                className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
              >
                Post a Listing
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
