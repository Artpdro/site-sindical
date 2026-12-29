<?php
/**
 * Importa para o banco o conteúdo que antes estava fixo no código do site
 * (CCTs, termos aditivos e a notícia do Seminário). Roda uma única vez, na criação das tabelas.
 */
declare(strict_types=1);

function run_seed(PDO $pdo): void
{
    $file = __DIR__ . '/seed-data.json';
    $data = is_file($file) ? json_decode((string) file_get_contents($file), true) : null;
    if (!is_array($data)) {
        return;
    }

    $pdo->beginTransaction();

    $doc = $pdo->prepare(
        'INSERT INTO documents (section, title, description, file_url, file_name, mime, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    );
    foreach (($data['documents'] ?? []) as $d) {
        $doc->execute([$d['section'], $d['title'], $d['description'] ?? null, $d['file_url'], $d['file_name'] ?? null, 'application/pdf', $d['created_at'], $d['created_at']]);
    }

    $news = $pdo->prepare(
        'INSERT INTO news (title, slug, summary, content, cover_url, category, status, published_at, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    foreach (($data['news'] ?? []) as $n) {
        $news->execute([$n['title'], $n['slug'], $n['summary'], $n['content'], $n['cover_url'] ?? null, $n['category'], $n['status'], $n['published_at'], $n['published_at'], $n['published_at']]);
    }

    $pdo->commit();
}
