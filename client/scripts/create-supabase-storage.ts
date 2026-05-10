import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const bucketName = "documents";

if (!url) {
  throw new Error("NEXT_PUBLIC_SUPABASE_URL is required.");
}

if (!key) {
  throw new Error("SUPABASE_SERVICE_ROLE_KEY is required.");
}

async function main() {
  const supabase = createClient(url!, key!);
  const { data, error } = await supabase.storage.createBucket(bucketName, {
    public: false,
  });

  if (error) {
    console.error("Failed to create storage bucket:", error.message);
    process.exit(1);
  }

  console.log("Storage bucket created:", data);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
