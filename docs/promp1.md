Your job is to be a frontend engineer, as such lets implement all pages usign @API.md as our base API and using supabase when required. The idea here is to have three (3) pages.

1. Models, we CRUD models to create a pipeline, we just needs a sequential list of models where the input (themografic images using a camera config.xml [out
of scope]) and th models will output one or a group of outputs metrics or images. What the models outputs is up to the model and we will be agnostic of it.
For now we will not go in that deep. As the detabase itself have not been prepared for this either too.

2. Parts, we CRUD parts, the idea behind this page is that parts need to be assign a model (pipeline) and we need to train this models to fit the sample
images for the part, this is specially important because the models are generilez versions, and we need to have specific versions of the models adapted to
the part.

3. Process, we create/start/stop a process, a process takes a part and uses its models to output the statistics, we have to have chats available for us to
use use (bards, scatter, lines, pie) that will take input from the ws enpoints, and display the current info. teh baseline for display is a three images
page where we display, the current image, and two previous. Lets keep that dynamic becauase the user will probably have a reconstruction image later so we
will have prev-current-future setup.

## Notes
- If at are missing API's please do not assume, write down a .md file calles FRONTEND.md where you will require the missing API's as well as any bug that
needs to be fixed on backend side.
- Lets keep the code as simple as possible, lets always prefer having native markdown rather than creating React components, Reacts components are meant for
when reutilization is required.
- If we need more dependencies (and we will) plase run the install commands.
- Please use zod to validate schemas and zudstand to handle stores (if needed).
- If at any point you consider the database is missing tables, plase reach out to the user rather than working around it.
- When making decisitions over the database, after confirming with the user for the path to take, assume the types are build and do not modify database.types.ts file.
- Bruno owns the database and we will create tables, RPC, etc. Do not write SQL.