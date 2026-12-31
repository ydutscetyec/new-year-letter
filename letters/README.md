# Editing the letters

No code is needed. Open a file, click the pencil (**Edit this file**), change the words, and click **Commit changes**. Render rebuilds the site in a minute or two.

- [`main-letter.txt`](main-letter.txt) is the letter everyone gets. Their name is added by itself.
- `personal/` holds letters for one person each. It is empty for now.

Leave an empty line between paragraphs. A short first paragraph, such as "Happy New Year!", becomes the big title.

## A letter for one person

Create a file such as `personal/ana.txt`:

```
To: Ana
From: Yrol
Opens for: Ana, Ana Marie Cruz
Color: pink
Seal: gold
Initial: A
Handwritten: P.S. One extra line in handwriting.

Happy New Year!

The letter goes here.
```

It opens when somebody types one of those names, or from the direct link `your-site/#for-ana`. Only `To:` and the letter are needed.

| Line | What it does |
| --- | --- |
| `Color:` | `midnight` (cream and navy) or `pink` |
| `Seal:` | `red` or `gold` |
| `Initial:` | One or two characters pressed into the seal |

Anyone who types a matching name can read that letter, so do not put anything private in it.
