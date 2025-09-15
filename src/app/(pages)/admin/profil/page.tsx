
'use client';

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
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { updateProfile } from '@/app/actions';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { transformGoogleDriveUrl } from '@/lib/utils';
import { useEffect, useState } from 'react';
import type { ProfileData } from '@/lib/profile';
import { Skeleton } from '@/components/ui/skeleton';

const formSchema = z.object({
  name: z.string().min(1, 'Nama tidak boleh kosong'),
  imageUrl: z.string().url({ message: "Harap masukkan URL gambar yang valid." }),
  imageHint: z.string(),
  bio: z.string().min(1, 'Bio tidak boleh kosong'),
});

async function getProfileForEditor(): Promise<ProfileData | null> {
    const res = await fetch(`/api/profile`);
    if (!res.ok) {
        return null;
    }
    return res.json();
}

export default function ProfileEditorPage() {
  const { toast } = useToast();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [initialImageUrl, setInitialImageUrl] = useState("");

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      imageUrl: "",
      imageHint: "",
      bio: "",
    },
  });

  useEffect(() => {
    async function fetchProfile() {
        setIsLoading(true);
        const profileData = await getProfileForEditor();
        if (profileData) {
            form.reset(profileData);
            setInitialImageUrl(profileData.imageUrl);
        }
        setIsLoading(false);
    }
    fetchProfile();
  }, [form]);

  const watchImageUrl = form.watch('imageUrl');

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const result = await updateProfile(values);
    if (result.success) {
      toast({
        title: 'Profil Diperbarui!',
        description: 'Perubahan profil Anda telah berhasil disimpan.',
      });
      router.refresh(); // Refresh the page to show new data
    } else {
      toast({
        title: 'Gagal Memperbarui',
        description: result.message || 'Terjadi kesalahan saat menyimpan.',
        variant: 'destructive',
      });
    }
  }

  if (isLoading) {
      return (
          <div className="animate-fade-in">
              <div className="mb-8">
                  <Skeleton className="h-10 w-1/3" />
                  <Skeleton className="h-4 w-1/2 mt-2" />
              </div>
              <Card>
                  <CardHeader>
                       <Skeleton className="h-8 w-1/4" />
                  </CardHeader>
                  <CardContent className="space-y-8">
                        <div className="flex items-center space-x-6">
                            <Skeleton className="size-24 rounded-full" />
                            <div className="flex-grow space-y-4">
                                <Skeleton className="h-10 w-full" />
                                <Skeleton className="h-10 w-full" />
                            </div>
                        </div>
                        <Skeleton className="h-10 w-full" />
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
        <h1 className="text-3xl font-bold tracking-tight">Edit Profil</h1>
        <p className="text-muted-foreground">Perbarui informasi profil publik Anda.</p>
      </div>


      <Card>
        <CardHeader>
          <CardTitle>Informasi Profil</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="flex items-center space-x-6">
                <Image 
                    src={transformGoogleDriveUrl(watchImageUrl || initialImageUrl)} 
                    alt="Pratinjau Profil" 
                    width={100} 
                    height={100}
                    className="rounded-full aspect-square object-cover"
                />
                <div className="flex-grow space-y-4">
                     <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nama</FormLabel>
                            <FormControl>
                              <Input placeholder="Nama lengkap Anda" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                       <FormField
                        control={form.control}
                        name="imageUrl"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>URL Foto Profil</FormLabel>
                            <FormControl>
                              <Input placeholder="https://contoh.com/foto.jpg" {...field} />
                            </FormControl>
                             <FormDescription>
                              Tempelkan URL untuk foto profil baru Anda, termasuk dari Google Drive.
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                </div>
              </div>
             
                <FormField
                control={form.control}
                name="imageHint"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Petunjuk AI untuk Gambar</FormLabel>
                    <FormControl>
                      <Input placeholder="misal: pria tersenyum" {...field} />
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
                name="bio"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tentang Saya (Bio)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Tulis deskripsi singkat tentang diri Anda..."
                        className="min-h-[200px]"
                        {...field}
                      />
                    </FormControl>
                     <FormDescription>
                      Anda dapat menggunakan tag HTML dasar seperti &lt;p&gt; untuk paragraf.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? 'Menyimpan...' : 'Simpan Perubahan'}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
