import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import BookPicker from "@/components/listening/BookPicker";

export const metadata = { title: "IELTS Reading – Cambridge 10–21" };

export default function ReadingBooksPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto max-w-6xl px-4 pt-14 pb-32">
        <h1 className="mb-8 text-3xl font-black tracking-tight md:text-4xl">Choose a Cambridge book for reading</h1>
        <BookPicker module="reading" />
      </main>
      <Footer />
    </div>
  );
}
