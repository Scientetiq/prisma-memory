# Stage `models`: what models are for, the question, the choice, the probe

This file gives you what to say, the one question to ask, the models you may name, and the probe that checks the
configured models before the stage is marked. The product's own table is "Recommended models" in `docs/models.md`; the
table below is the same.

## 1. Say the minimum first

In their words, before the question:

- **Without models the memory works**: it saves records and finds them by their words.
- **A chat model** writes the summaries, pulls out decisions and events, and reads documents and meetings into
  records. **A model for search by meaning** finds a record when the question uses other words than the record.
  These are two different jobs; one key from one provider can serve both.
- The memory calls them over the internet at the provider; it does not run models itself, and needs no GPU.

## 2. The question: one message, with the warning in it

> What do you have for the models?
> (a) an OpenAI API key. If you have ChatGPT Pro or Business: by OpenAI's help pages as of 8 December 2026 these
>     plans include monthly API credits, which you claim yourself in ChatGPT → Settings → Billing → API credits,
>     for an API organisation, where you then make an API key; Plus has none. A ChatGPT subscription by itself is
>     not an API key.
> (b) an OpenRouter key: one key for both jobs.
> (c) another provider.
> (d) nothing yet: we add models later, and the memory works without them meanwhile.
> Whichever provider you choose receives the text of records marked open, for summaries and search. Records marked
> closed are not sent to it.

Choosing a provider is their consent to send it the text of open records: no second yes follows. "I don't know"
without a key is (d). What OpenAI includes in which plan can change; say the date, and if they cannot find the
credits, the provider's own help page is the place to look, not you.

| Answer | What you do |
|---|---|
| (a), (b), or two keys | Section 3: the models of the table, then section 4 |
| (c) another provider | Ask the provider's name and whether its API is OpenAI-compatible, Anthropic, Gemini, Voyage or Cohere (`docs/models.md`, the settings table). You name no model for it: they bring the model names from their provider (a chat model with structured outputs and tool calls; for search, a model whose vector size the product knows or reads from the provider: section 4 says), and the probe checks the chat model's structured response and the embedding vector size |
| (d) nothing yet (the default for "decide for me" without a key) | Nothing now. Models are added later in the panel, page "AI providers" (`/admin/models`), with nothing to undo. `models_choice none`, `models_probe skipped` |
| "Show me how it looks first", without any provider | The installer's model simulator: pages and processing come alive, but **the answers are not from a model**. Moving such an installation to real models later means changing its embedding model, an administrator procedure in `docs/models.md`; simplest on a server they are willing to reinstall. Add `--demo` to the installer run (`references/install.md`, section 3), which is why this question comes before the installer. `models_choice demo`, `models_probe skipped` |

## 3. The recommended models (checked on 8 December 2026)

These are the only providers, models and prices you name. Prices and model names change: say the date, and "check
the provider's page" with any price.

| Case | Chat model | Search by meaning | Fallback chat model |
|---|---|---|---|
| One OpenAI API key | `gpt-6-luna` | `text-embedding-3-large` | none named here: see below |
| One OpenRouter key | `openai/gpt-6-luna` | `openai/text-embedding-3-large` | `anthropic/claude-haiku-5.5` |
| Two keys (a separate embedding provider) | as above, with the OpenAI or the OpenRouter key | `voyage-4` (a Voyage key) | as above |

Why these (say it when they ask): choose a chat model that supports strict structured outputs and tool calls; the
probe checks the configured model and its structured response. The model for search is one whose vector size the
product knows.
Prices on 8 December 2026, per million tokens: `gpt-6-luna` $0.10 in / $0.50 out (directly and through OpenRouter);
`text-embedding-3-large` $0.13; `anthropic/claude-haiku-5.5` on OpenRouter $0.10 / $0.50; `voyage-4` about $0.06
(the product's table, `docs/models.md`). With the second key, search uses `voyage-4`. The example configures 2048
dimensions.

**The fallback.** With an OpenRouter key, when the probe answers `chat: failed model_not_found` for
`openai/gpt-6-luna`, write `anthropic/claude-haiku-5.5` as the chat model (and in its `allow_open` pair) and probe
again. With an OpenAI key this skill names no second model: the product cannot list what a key may use, so say that
the key's project may not include this model yet, and ask them to look at the models their key may use on the
provider's page and give you one that does structured outputs and tool calls; the probe then checks the configured
model and its structured response. Never write a name that is not in the table or from the person.

The settings for each case, in the shape of the product's template
(`~/prisma-memory/deploy/compose/provision/models.example.json` on the server):

| Setting | OpenAI key | OpenRouter key | Voyage key (search only) |
|---|---|---|---|
| `chat_provider` | `openai-compatible` | `openai-compatible` | |
| `chat_base_url` | `https://api.openai.com/v1` | `https://openrouter.ai/api/v1` | |
| `chat_model` | `gpt-6-luna` | `openai/gpt-6-luna` | |
| `embeddings_provider` | `openai-compatible` | `openai-compatible` | `voyage` |
| `embeddings_base_url` | `https://api.openai.com/v1` | `https://openrouter.ai/api/v1` | `https://api.voyageai.com` |
| `embeddings_model` | `text-embedding-3-large` | `openai/text-embedding-3-large` | `voyage-4` |
| `embeddings_params` | (none: the product stores 1024 numbers) | (none) | `{"dims": 2048, "native_dims": 2048}` |

## 4. Connecting them

1. Write the file `models.json` into the state folder (`sh "$S/state.sh" path` prints it; use your file tool). It
   holds **no key**:

   ```json
   { "format": "prisma-provision/1", "items": [
     { "category": "models", "key": "chat_provider", "value": "openai-compatible" },
     { "category": "models", "key": "chat_base_url", "value": "https://openrouter.ai/api/v1" },
     { "category": "models", "key": "chat_model", "value": "openai/gpt-6-luna" },
     { "category": "models", "key": "embeddings_provider", "value": "openai-compatible" },
     { "category": "models", "key": "embeddings_base_url", "value": "https://openrouter.ai/api/v1" },
     { "category": "models", "key": "embeddings_model", "value": "openai/text-embedding-3-large" },
     { "category": "models", "key": "allow_open", "value": [
       { "base_url": "https://openrouter.ai/api/v1", "model": "openai/gpt-6-luna" },
       { "base_url": "https://openrouter.ai/api/v1", "model": "openai/text-embedding-3-large" } ] }
   ] }
   ```

   That is the case "one OpenRouter key"; put in the values of their case from the table above. The provider kind
   follows the **kind of API at the address**, not the brand of the model. `allow_open` lists each address-and-model
   pair. For a model of another provider, read "Recommended models" in `~/prisma-memory/docs/models.md` on the server
   (`sh "$S/ssh-run.sh" --as install -- 'sed -n "/^## Recommended models/,/^## Changing/p" ~/prisma-memory/docs/models.md'`);
   when its vector size is not there, leave `embeddings_params` out: the probe reads the size the model answers with
   and prints it (`dims=`), and you say it before records exist, because the model and its size are awkward to change
   once records exist.
2. Look, then apply:
   `sh "$S/server.sh" admin provision --dry-run < "<state folder>/models.json"`, then the same without `--dry-run`.
3. The keys, each through the window (announce, say the code, then):
   `sh "$S/secret.sh" give --purpose model-key-chat --target "<endpoint host>"` (the setting `models.chat_api_key`),
   and the same with `model-key-embeddings` (`models.embeddings_api_key`). `result: saved` reports only a length; the
   product stores the key encrypted. When one key serves both, the person types it twice: say so before, and why
   (two settings).
4. **The probe, before the stage is marked:**

   ```sh
   sh "$S/server.sh" admin models-test
   ```

   It asks the product to try the saved connections (the product's own test: the model in the provider's list, a
   call with a strict schema, and for search the vector size) and prints `chat: ok model=<name>` and `embeddings: ok
   model=<name> dims=<n>`, or `failed <code>` for a role. Exit 0 means every configured role passed, 1 that a role
   failed, 4 that no role is configured, and 3 that the product gave no answer (a line `models: …` or
   `admin-call: …` says why; nothing is recorded: `sh "$S/server.sh" admin health`, then the probe again). On 0
   and 1 it records `models_probe` in the state itself. Say the result in one sentence. A failure is one word; say it in plain words:

   | Code | In plain words | What you do |
   |---|---|---|
   | `model_not_found` | The provider does not offer that name to this key | The fallback above; or a typo in the name |
   | `auth` | The key is not accepted | They check or make a key; announce and enter it again |
   | `schema_rejected` | The model does not answer by a strict schema | Another model: the fallback, or one they bring |
   | `timeout`, `dns_error` | The provider did not answer from the server | Run the probe again in a minute; then the address |
   | `destination_denied` | The pair is missing from `allow_open` | Fix the file, apply it again |
   | `not_a_model_api` | The address is not a model API | The address of their case in the table |
   | `incomplete` | A role has some settings and not others | Fill in the role, or leave it out entirely |
   | `rate-limited` | More than six probes in a minute | Wait a minute |
   | another code | Show it as printed | Do not guess its meaning |

   While setup mode is open a corrected file can be applied again (provisioning corrects its own earlier values),
   and a key is simply stored again. Never loosen the data policy (`allow_open`, `allow_closed`) to get a pass.

If the person pasted a key into the chat, the window takes the replacement they make at their provider; when they
cannot replace it on the spot, the same key may go through the window so that the memory works today, and you say
that the pasted one should be replaced soon and the new one entered in the panel (page "AI providers").

A model service on the same server needs extra network steps (`docs/installation.md`, "A model endpoint on the same
server"): this skill does not do them; tell the person and name the section. An endpoint on their own hardware may
be allowed to receive closed records too: that is the list `models.allow_closed`, their decision.

## 5. Marking the stage

Only after `models-test` exits 0, or for the choices without models:

```sh
sh "$S/state.sh" set models_choice real      # or none, or demo
sh "$S/state.sh" set models_probe skipped    # only for none and demo: models-test writes ok or failed itself
sh "$S/state.sh" done models
```

With a probe that keeps failing and a person who wants to go on, do not mark the stage: say in one sentence which
role failed and why, that the memory meanwhile works by words, and go on with the next stage on their word; the
stage stays open in the state, so `references/resume.md` brings you back to it. After setup mode is closed, model
settings and keys are changed in the panel's page "AI providers", which can test a connection too.
