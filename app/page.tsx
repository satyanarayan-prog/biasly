import { HomePage } from "@/components/home-page";
import { getArticles } from "@/lib/supabase/queries/articles";

export default async function Home() {
  const articles = await getArticles(12);
  return <HomePage articles={articles} />;
}
