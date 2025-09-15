
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getRelatedArticles } from '@/app/actions';
import { type Article } from '@/lib/articles';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';

interface RelatedArticlesProps {
  currentArticle: Article;
}

// Client-side fetcher for all articles to find related ones by title
async function fetchAllArticles(): Promise<Article[]> {
    const res = await fetch('/api/articles');
    if (!res.ok) return [];
    return res.json();
}

export function RelatedArticles({ currentArticle }: RelatedArticlesProps) {
  const [suggestions, setSuggestions] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchSuggestions() {
      setLoading(true);
      const [suggestedTitles, allArticles] = await Promise.all([
         getRelatedArticles(currentArticle.content, currentArticle.title),
         fetchAllArticles()
      ]);
      
      const related = suggestedTitles
        .map(title => allArticles.find(a => a.title === title && a.slug !== currentArticle.slug))
        .filter((a): a is Article => a !== undefined)
        .slice(0, 3);

      setSuggestions(related);
      setLoading(false);
    }

    fetchSuggestions();
  }, [currentArticle.slug, currentArticle.content, currentArticle.title]);

  if (loading) {
    return (
      <div>
        <h2 className="text-2xl font-bold tracking-tight mb-6">Anda mungkin juga suka</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <Skeleton className="h-28 w-full rounded-lg" />
          <Skeleton className="h-28 w-full rounded-lg" />
          <Skeleton className="h-28 w-full rounded-lg" />
        </div>
      </div>
    );
  }

  if (suggestions.length === 0) {
    return null;
  }

  return (
    <div>
      <h2 className="text-2xl font-bold tracking-tight mb-6">Anda mungkin juga suka</h2>
      <div className="grid gap-6 md:grid-cols-3">
        {suggestions.map((article) => (
          <Link href={`/artikel/${article.slug}`} key={article.slug} className="group block">
            <Card className="h-full transition-all duration-300 hover:bg-accent hover:-translate-y-1 hover:shadow-md">
              <CardHeader>
                <CardTitle className="text-lg font-semibold group-hover:text-primary transition-colors">{article.title}</CardTitle>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
