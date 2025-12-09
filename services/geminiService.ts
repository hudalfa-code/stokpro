import { GoogleGenAI } from "@google/genai";
import { Product, Sale } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeBusinessData = async (products: Product[], sales: Sale[]): Promise<string> => {
  try {
    // Prepare a summary to send to Gemini to avoid token limits with raw large datasets
    const lowStockItems = products.filter(p => p.stock <= p.minStockLevel).map(p => p.name);
    const totalRevenue = sales.reduce((acc, curr) => acc + curr.totalPrice, 0);
    const topSellingProducts = sales.reduce((acc, sale) => {
      acc[sale.productName] = (acc[sale.productName] || 0) + sale.quantity;
      return acc;
    }, {} as Record<string, number>);

    const summary = JSON.stringify({
      totalProducts: products.length,
      lowStockWarnings: lowStockItems,
      totalRevenue,
      salesCount: sales.length,
      topSelling: topSellingProducts
    });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Aşağıdaki işletme verilerini analiz et ve stratejik tavsiyeler ver. Yanıtı Türkçe, profesyonel, madde işaretli ve okunması kolay bir formatta ver (Markdown kullan).
      
      Veri Özeti:
      ${summary}
      
      Lütfen şunlara odaklan:
      1. Stok durumu riskleri.
      2. Satış performansı değerlendirmesi.
      3. Kârlılığı artırmak için öneriler.`,
      config: {
        systemInstruction: "Sen deneyimli bir işletme danışmanı ve veri analistisin.",
        temperature: 0.7,
      }
    });

    return response.text || "Analiz oluşturulamadı.";
  } catch (error) {
    console.error("Gemini AI Analysis Error:", error);
    return "Yapay zeka analizi şu anda kullanılamıyor. Lütfen API anahtarınızı kontrol edin.";
  }
};