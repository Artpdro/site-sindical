<?php
/**
 * Importa para o banco o conteúdo que antes estava fixo no código do site
 * (documentos das abas e notícias). Roda uma única vez, na criação das tabelas.
 */
declare(strict_types=1);

function run_seed(PDO $pdo): void
{
    $file = __DIR__ . '/seed-data.json';
    if (!is_file($file)) {
        return;
    }
    $data = json_decode((string) file_get_contents($file), true);
    if (!is_array($data)) {
        return;
    }
    $now = date('Y-m-d H:i:s');

    $pdo->beginTransaction();

    $doc = $pdo->prepare(
        'INSERT INTO documents (section, title, external_url, sort_order, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)'
    );
    foreach (($data['documents'] ?? []) as $section => $items) {
        foreach ($items as $i => $item) {
            $doc->execute([$section, $item['title'], $item['url'], $i, $now, $now]);
        }
    }

    $news = $pdo->prepare(
        "INSERT INTO news (title, category, excerpt, content, image_url, link_url, status, published_at, created_at, updated_at)
         VALUES (?, ?, ?, NULL, ?, ?, 'published', ?, ?, ?)"
    );
    foreach (($data['news'] ?? []) as $n) {
        $news->execute([
            $n['title'], $n['category'], $n['excerpt'],
            $n['image_url'] ?? null, $n['link_url'] ?? null,
            $n['published_at'], $now, $now,
        ]);
    }

    $pdo->commit();
}
