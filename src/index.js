
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    const corsHeaders = {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    if (url.pathname === "/api/health") {
      return Response.json({
        success: true,
        message: "32-maktab serveri ishlayapti"
      }, { headers: corsHeaders });
    }

    if (url.pathname === "/api/news" && request.method === "GET") {
      try {
        const result = await env.DB.prepare(
          "SELECT id, title, content, image_url, created_at FROM news ORDER BY id DESC"
        ).all();

        return Response.json(result.results, {
          headers: corsHeaders
        });
      } catch (error) {
        return Response.json({
          success: false,
          error: "Yangiliklarni olishda xatolik"
        }, {
          status: 500,
          headers: corsHeaders
        });
      }
    }

    return Response.json({
      success: true,
      message: "32-MAKTAB RASMIY PORTALI API"
    }, { headers: corsHeaders });
  }
};
