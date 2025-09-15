
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getArticles } from '@/lib/articles';
import { PlusCircle, MoreHorizontal } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { DeleteArticleButton } from '@/components/delete-article-button';

export default async function AdminKaryaPage() {
  const articles = await getArticles();
  const karyaArticles = articles.filter(
    (article) => article.category === 'Berita' || article.category === 'Resume Buku'
  );

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Karya</h1>
          <p className="text-muted-foreground">Kelola semua berita dan resume buku Anda.</p>
        </div>
        <Button asChild>
          <Link href="/admin/editor">
            <PlusCircle className="mr-2 h-4 w-4" /> Tulisan Baru
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Semua Karya</CardTitle>
          <CardDescription>
            Total {karyaArticles.length} karya telah dipublikasikan.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Judul</TableHead>
                  <TableHead className="hidden md:table-cell">Kategori</TableHead>
                  <TableHead className="hidden md:table-cell">Tanggal</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {karyaArticles.map((article) => (
                  <TableRow key={article.slug}>
                    <TableCell className="font-medium">{article.title}</TableCell>
                    <TableCell className="hidden md:table-cell">{article.category}</TableCell>
                    <TableCell className="hidden md:table-cell">{article.date}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Buka menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                           <DropdownMenuItem asChild>
                            <Link href={`/artikel/${article.slug}`}>Lihat</Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href={`/admin/editor?slug=${article.slug}`}>Edit</Link>
                          </DropdownMenuItem>
                          <DeleteArticleButton slug={article.slug} title={article.title}>
                            <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-destructive">
                                Hapus
                            </DropdownMenuItem>
                          </DeleteArticleButton>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
