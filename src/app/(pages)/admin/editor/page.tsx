
'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { createOrUpdateArticle } from '@/app/actions';
import { Skeleton } from '@/components/ui/skeleton';


const formSchema = z.object({
  title: z.string().min(1, 'Judul tidak boleh kosong'),
  slug: z.string().min(1, 'Slug tidak boleh kosong'),
  date: z.string().min(1, 'Tanggal tidak boleh kosong'),
  category: z.enum(['Artikel', 'Opini', 'Berita', 'Resume Buku']),
  excerpt: z.string().min(1, 'Kutipan tidak boleh kosong'),
  content: z.string().min(1, 'Konten tidak boleh kosong'),
  image: z.string().url({ message: "Harap masukkan URL gambar yang valid." }).or(z.literal('')),
  imageHint: z.string(),
});

export default function EditorPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const slug = searchParams.get('slug');
  const { toast } = useToast();
  const isEditing = Boolean(slug);
  const [isLoading, setIsLoading] = useState(isEditing);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      slug: '',
      date: new Date().toISOString().split('T')[0],
      category: 'Artikel',
      excerpt: '',
      content: '',
      image: '',
      imageHint: '',
    },
  });

  useEffect(() => {
    if (isEditing && slug) {
      const fetchArticle = async () => {
        setIsLoading(true);
        // Fetch from the new API route
        const res = await fetch(`/api/articles/${slug}`);
        if(res.ok) {
            const article = await res.json();
             if (article) {
                // Ensure date is in 'yyyy-mm-dd' format for the input
                if (article.date) {
                    article.date = new Date(article.date).toISOString().split('T')[0];
                }
                form.reset(article);
             } else {
                toast({ title: "Artikel tidak ditemukan", variant: "destructive" });
             }
        } else {
             toast({ title: "Gagal memuat artikel", variant: "destructive" });
        }
        setIsLoading(false);
      };
      fetchArticle();
    }
  }, [isEditing, slug, form, toast]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const result = await createOrUpdateArticle(values, slug);
    if (result.success) {
      toast({
        title: `Tulisan ${isEditing ? 'Diperbarui' : 'Dibuat'}!`,
        description: 'Perubahan Anda telah berhasil disimpan.',
      });
      router.push('/admin'); // Redirect to the list after saving
      router.refresh();
    } else {
      toast({
        title: 'Gagal Menyimpan',
        description: result.message || 'Terjadi kesalahan saat menyimpan.',
        variant: 'destructive',
      });
    }
  }
  
    if (isLoading) {
        return (
             <div className="animate-fade-in">
                <div className="mb-8">
                     <Skeleton className="h-10 w-3/4" />
                     <Skeleton className="h-4 w-1/2 mt-2" />
                </div>
                <Card>
                    <CardHeader>
                        <Skeleton className="h-8 w-1/3" />
                    </CardHeader>
                    <CardContent className="space-y-8">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                        <div className="grid md:grid-cols-2 gap-8">
                             <Skeleton className="h-10 w-full" />
                             <Skeleton className="h-10 w-full" />
                        </div>
                        <Skeleton className="h-20 w-full" />
                        <Skeleton className="h-40 w-full" />
                        <Skeleton className="h-10 w-32" />
                    </CardContent>
                </Card>
            </div>
        )
    }

  return (
    <div className="animate-fade-in">
        <div className="mb-8">
            <h1 className="text-3xl font-bold tracking-tight">
                {isEditing ? 'Edit Tulisan' : 'Tulisan Baru'}
            </h1>
            <p className="text-muted-foreground">
                {isEditing ? 'Perbarui detail tulisan Anda.' : 'Buat tulisan baru untuk blog Anda.'}
            </p>
        </div>


      <Card>
        <CardHeader>
          <CardTitle>Konten Tulisan</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Judul</FormLabel>
                    <FormControl>
                      <Input placeholder="Judul tulisan Anda" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="slug"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Slug</FormLabel>
                    <FormControl>
                      <Input placeholder="judul-tulisan-unik" {...field} />
                    </FormControl>
                    <FormDescription>
                      Ini adalah bagian dari URL yang ramah SEO.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid md:grid-cols-2 gap-8">
                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tanggal</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Kategori</FormLabel>
                       <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih kategori" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Artikel">Artikel</SelectItem>
                          <SelectItem value="Opini">Opini</SelectItem>
                          <SelectItem value="Berita">Berita</SelectItem>
                          <SelectItem value="Resume Buku">Resume Buku</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
               <FormField
                control={form.control}
                name="image"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>URL Gambar</FormLabel>
                    <FormControl>
                      <Input placeholder="https://contoh.com/gambar.jpg" {...field} />
                    </FormControl>
                     <FormDescription>
                      Tempelkan URL gambar, termasuk dari tautan Google Drive.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="imageHint"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Petunjuk AI untuk Gambar</FormLabel>
                    <FormControl>
                      <Input placeholder="misal: buku di meja" {...field} />
                    </FormControl>
                    <FormDescription>
                      Satu atau dua kata kunci untuk membantu AI memahami gambar.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="excerpt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Kutipan</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Ringkasan singkat dari tulisan Anda..."
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Konten</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Tulis lengkap tulisan Anda di sini."
                        className="min-h-[300px]"
                        {...field}
                      />
                    </FormControl>
                     <FormDescription>
                      Cukup tempelkan tulisan Anda. Paragraf baru akan dibuat secara otomatis.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? 'Menyimpan...' : (isEditing ? 'Perbarui Tulisan' : 'Publikasikan Tulisan')}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}

    