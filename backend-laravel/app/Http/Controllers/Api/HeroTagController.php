<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\HeroTag;
use Illuminate\Http\Request;

class HeroTagController extends Controller
{
    // Publik: Ambil semua tag urut berdasarkan sort_order
    public function index()
    {
        return response()->json([
            'data' => HeroTag::orderBy('sort_order', 'asc')->get()
        ]);
    }

    // Admin: Tambah tag baru
    public function store(Request $request)
    {
        $validated = $request->validate([
            'label' => 'required|string|max:50',
            'is_highlight' => 'boolean',
            'sort_order' => 'integer',
        ]);

        $tag = HeroTag::create($validated);
        return response()->json(['message' => 'Tag berhasil ditambahkan', 'data' => $tag], 201);
    }

    // Admin: Edit tag
    public function update(Request $request, $id)
    {
        $tag = HeroTag::findOrFail($id);
        $validated = $request->validate([
            'label' => 'required|string|max:50',
            'is_highlight' => 'boolean',
            'sort_order' => 'integer',
        ]);

        $tag->update($validated);
        return response()->json(['message' => 'Tag berhasil diperbarui', 'data' => $tag]);
    }

    // Admin: Hapus tag
    public function destroy($id)
    {
        $tag = HeroTag::findOrFail($id);
        $tag->delete();
        return response()->json(['message' => 'Tag berhasil dihapus']);
    }
}