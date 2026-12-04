  import supabase, { supabaseUrl } from "./supabase";

  export async function getCabins() {
    const { data, error } = await supabase.from("cabins").select("*");

    if (error) {
      console.log(error);
      throw new Error("Cabins could not be loaded");
    }
    return data;
  }

  export async function createEditCabin(newCabin, id) {
    const hasImagePath = newCabin.image?.startsWith?.(supabaseUrl);
    console.log(hasImagePath);

    const imageName = `${Math.random()}-${newCabin.image.name}`.replaceAll(
      "/",
      "",
    );
    const imagePath = hasImagePath
      ? newCabin.image
      : `${supabaseUrl}/storage/v1/object/public/cabin-images/${imageName}`;

    let query = supabase.from("cabins");
    // 1. CREATE CABIN
    if (!id) query = query.insert([{ ...newCabin, image: imagePath }]);

    // 2. EDIT CABIN
    if (id) query = query.update({ ...newCabin, image: imagePath }).eq("id", id);
    // .select();

    const { data, error } = await query.select().single();

    if (error) {
      console.log(error);
      throw new Error("Cabin could not be created");
    }

    // UPLOAD IMAGE
    if (hasImagePath) return data;

    const { error: storageError } = await supabase.storage
      .from("cabin-images")
      .upload(imageName, newCabin.image);

    // DELETE THE CABIN IF THERE WAS AN ERROR UPLOADING IMAGE
    if (storageError) {
      await supabase.from("cabins").delete().eq("id", data.id);
      throw new Error(
        "Cabin image could not be uploaded and the cabin was not created",
      );
    }
    return data;
  }

  export async function deleteCabinApi(id) {
    const { data, error } = await supabase.from("cabins").delete().eq("id", id);

    if (error) {
      console.log(error);
      throw new Error("Cabin could not be deleted");
    }
    return data;
  }
