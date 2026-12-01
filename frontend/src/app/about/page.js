import { Container } from "@/components/ui/Container";

export const metadata = {
  title: "About Us | Northstar",
  description: "Learn more about Northstar and our mission.",
};

export default function AboutPage() {
  return (
    <div className="py-16 md:py-24">
      <Container className="max-w-3xl">
        <h1 className="about-title text-3xl font-bold tracking-tight sm:text-4xl">
          About Northstar
        </h1>
        <p className="about-copy mt-6 text-lg leading-8">
          Northstar brings your products, customers and orders together in one clear workspace, so you can spend less time searching for numbers and more time acting on them.
        </p>
        <p className="about-copy mt-4 text-lg leading-8">
          From daily sales and inventory to customer history and insights, everything lives in a single dashboard built to help small teams understand their business and keep growing.
        </p>
      </Container>
    </div>
  );
}
