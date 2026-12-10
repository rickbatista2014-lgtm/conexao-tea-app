
export const uploadImageToCloudinary = async (file: File): Promise<string> => {
  const cloudName = "dpziw9wmg";
  const uploadPreset = "feed_upload";

  const url = `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`;

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", uploadPreset);

  try {
    const response = await fetch(url, {
      method: "POST",
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Erro Cloudinary:", data);
      throw new Error(data.error?.message || "Erro no upload");
    }

    if (!data.secure_url || !data.secure_url.startsWith("https://res.cloudinary.com/")) {
      throw new Error("O Cloudinary não retornou um endereço válido para a imagem.");
    }

    console.log("Arquivo enviado ao Cloudinary:", data.secure_url);

    return data.secure_url;
  } catch (error) {
    console.error("Erro no upload:", error);
    throw error;
  }
};
