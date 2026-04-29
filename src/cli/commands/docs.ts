import type { Command } from 'commander';
import { client, api } from '../client.js';
import {
  header, success, error, shortId, blank, info, truncate, colors as c,
  isJsonMode, jsonOut,
} from '../format.js';

export function registerDocCommands(program: Command) {
  const docs = program
    .command('docs')
    .description('Knowledge base / documents');

  docs
    .command('list')
    .alias('ls')
    .description('List all documents')
    .option('--tree', 'Show as tree structure')
    .action(async (opts) => {
      try {
        if (opts.tree) {
          const tree = await client.query(api.documents.listAsTree, {});
          if (isJsonMode()) { jsonOut(tree); return; }

          header('DOCUMENTS');
          if (tree.length === 0) {
            info('No documents found. Run: nova docs seed');
            blank();
            return;
          }

          printTree(tree, 0);
          blank();
        } else {
          const result = await client.query(api.documents.list, {});
          if (isJsonMode()) { jsonOut(result); return; }

          header('DOCUMENTS');
          if (result.length === 0) {
            info('No documents found. Run: nova docs seed');
            blank();
            return;
          }

          for (const doc of result) {
            const icon = doc.isFolder ? `${c.yellow}[DIR]${c.reset}` : `${c.cyan}[DOC]${c.reset}`;
            console.log(`  ${icon} ${c.bold}${doc.title}${c.reset}  ${c.dim}${doc.path}${c.reset}  ${shortId(doc._id)}`);
          }
          blank();
          info(`${result.length} documents`);
          blank();
        }
      } catch (e) {
        error(`Failed to list documents: ${e instanceof Error ? e.message : e}`);
      }
    });

  docs
    .command('get <pathOrId>')
    .description('View a document by path or ID')
    .action(async (pathOrId) => {
      try {
        let doc;
        // Try path first
        if (pathOrId.startsWith('/')) {
          doc = await client.query(api.documents.getByPath, { path: pathOrId });
        }
        // Fall back to ID
        if (!doc) {
          try {
            doc = await client.query(api.documents.get, { id: pathOrId });
          } catch {
            // Invalid ID format
          }
        }

        if (!doc) { error(`Document "${pathOrId}" not found.`); return; }

        if (isJsonMode()) { jsonOut(doc); return; }

        header(`DOC: ${doc.title}`);
        console.log(`  ${c.dim}Path:${c.reset}    ${doc.path}`);
        console.log(`  ${c.dim}ID:${c.reset}      ${doc._id}`);
        console.log(`  ${c.dim}Type:${c.reset}    ${doc.isFolder ? 'Folder' : 'Document'}`);
        if (doc.updatedAt) {
          console.log(`  ${c.dim}Updated:${c.reset} ${new Date(doc.updatedAt).toLocaleString()}`);
        }
        blank();

        if (doc.content) {
          console.log(`  ${c.bold}Content${c.reset}`);
          console.log(`  ${'─'.repeat(40)}`);
          for (const line of doc.content.split('\n')) {
            console.log(`  ${line}`);
          }
          blank();
        }
      } catch (e) {
        error(`Failed to get document: ${e instanceof Error ? e.message : e}`);
      }
    });

  docs
    .command('create <title>')
    .description('Create a new document')
    .requiredOption('-p, --path <path>', 'Document path (e.g., /docs/my-file.md)')
    .option('-c, --content <content>', 'Document content', '')
    .option('--folder', 'Create as folder')
    .option('--parent <parentId>', 'Parent folder ID')
    .action(async (title, opts) => {
      try {
        const id = await client.mutation(api.documents.create, {
          title,
          content: opts.content,
          path: opts.path,
          isFolder: opts.folder || false,
          parentId: opts.parent,
        });

        if (isJsonMode()) { jsonOut({ id, title, path: opts.path }); return; }
        success(`Document created: ${title}`);
        info(`Path: ${opts.path}`);
        info(`ID: ${id}`);
        blank();
      } catch (e) {
        error(`Failed to create document: ${e instanceof Error ? e.message : e}`);
      }
    });

  docs
    .command('update <id>')
    .description('Update a document')
    .option('-t, --title <title>', 'New title')
    .option('-c, --content <content>', 'New content')
    .option('-u, --updated-by <name>', 'Updated by')
    .action(async (id, opts) => {
      try {
        await client.mutation(api.documents.update, {
          id,
          title: opts.title,
          content: opts.content,
          updatedBy: opts.updatedBy,
        });
        success('Document updated.');
        blank();
      } catch (e) {
        error(`Failed to update document: ${e instanceof Error ? e.message : e}`);
      }
    });

  docs
    .command('delete <id>')
    .alias('rm')
    .description('Delete a document (and children if folder)')
    .action(async (id) => {
      try {
        await client.mutation(api.documents.remove, { id });
        success('Document deleted.');
        blank();
      } catch (e) {
        error(`Failed to delete document: ${e instanceof Error ? e.message : e}`);
      }
    });

  docs
    .command('seed')
    .description('Seed initial documents')
    .action(async () => {
      try {
        const result = await client.mutation(api.documents.seed, {});
        if (isJsonMode()) { jsonOut(result); return; }
        success(result.message);
        blank();
      } catch (e) {
        error(`Failed to seed documents: ${e instanceof Error ? e.message : e}`);
      }
    });

  docs.action(async () => {
    await docs.commands.find((c) => c.name() === 'list')!.parseAsync(['--tree'], { from: 'user' });
  });
}

function printTree(nodes: any[], depth: number) {
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    const isLast = i === nodes.length - 1;
    const prefix = depth === 0 ? '  ' : '  ' + '│  '.repeat(depth - 1) + (isLast ? '└─ ' : '├─ ');
    const icon = node.isFolder ? `${c.yellow}📁${c.reset}` : `${c.cyan}📄${c.reset}`;
    console.log(`${prefix}${icon} ${c.bold}${node.title}${c.reset}  ${c.dim}${node.path}${c.reset}`);
    if (node.children?.length) {
      printTree(node.children, depth + 1);
    }
  }
}
