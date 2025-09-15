
'use server';

import { revalidatePath } from 'next/cache';
// Firebase-related imports are no longer needed for writes
// import { adminDb } from '@/lib/firebase';
import { suggestRelatedArticles } from '@/ai/flows/suggest-related-articles';
import { Article } from '@/lib/articles';

export async function getRelatedArticles(articleContent: string, currentArticleTitle: string) {
  try {
    const result = await suggestRelatedArticles({ articleContent, currentArticleTitle });
    return result.relatedArticles || [];
  } catch (error) {
    console.error('Error fetching related articles:', error);
    return [];
  }
}

interface ProfileData {
    name: string;
    imageUrl: string;
    imageHint: string;
    bio: string;
}

export async function updateProfile(data: ProfileData) {
    console.log('Profile update simulated. Data:', data);
    // In a static-only version, we don't actually save this to a database.
    // We just simulate success and revalidate to reflect any UI changes if needed.
    revalidatePath('/tentang');
    revalidatePath('/admin/profil');
    return { success: true, message: 'Simulasi pembaruan profil berhasil.' };
}

// Type for the article form data
type ArticleFormData = Omit<Article, 'comments'>;


function revalidateAllPaths() {
    revalidatePath('/');
    revalidatePath('/admin');
    revalidatePath('/admin/karya');
    revalidatePath('/artikel/[slug]', 'layout');
    revalidatePath('/tulisan');
    revalidatePath('/berita');
    revalidatePath('/resume-buku');
}

export async function createOrUpdateArticle(
  data: ArticleFormData,
  existingSlug: string | null
) {
    console.log(`Article ${existingSlug ? 'update' : 'creation'} simulated. Data:`, data);
    // Simulate a successful save without writing to any database.
    revalidateAllPaths();
    return { success: true, message: `Simulasi penyimpanan artikel berhasil.` };
}

export async function deleteArticle(slug: string) {
    console.log(`Article deletion simulated for slug: ${slug}`);
    // Simulate a successful deletion.
    revalidateAllPaths();
    return { success: true, message: 'Simulasi penghapusan artikel berhasil.' };
}
