<?php

namespace App\Http\Controllers;

use App\Models\Journey;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class JourneyController extends Controller
{
    private function formatJourney(Journey $journey): array
    {
        $imageUrl = null;
        if ($journey->image) {
            $imageUrl = str_starts_with($journey->image, '/storage/') || str_starts_with($journey->image, 'http')
                ? $journey->image
                : '/storage/' . ltrim($journey->image, '/');
        }

        return [
            'id' => $journey->id,
            'year' => $journey->year,
            'badge' => $journey->badge,
            'title' => $journey->title,
            'description' => $journey->description,
            'sort_order' => $journey->sort_order,
            'image' => $imageUrl,
            'created_at' => $journey->created_at,
            'updated_at' => $journey->updated_at,
        ];
    }

    public function index()
    {
        $journeys = Journey::orderBy('sort_order')
            ->orderBy('year')
            ->get()
            ->map(fn (Journey $j) => $this->formatJourney($j));

        return response()->json([
            'data' => $journeys,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'year' => 'required|string|max:20',
            'badge' => 'required|string|max:100',
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'sort_order' => 'nullable|integer',
            'image' => 'nullable|image|mimes:png,jpg,jpeg,webp|max:5120',
        ]);

        if ($request->hasFile('image')) {
            $validated['image'] = $request->file('image')->store('journeys', 'public');
        }

        $journey = Journey::create($validated);
        return response()->json(['data' => $this->formatJourney($journey)], 201);
    }

    public function update(Request $request, Journey $journey)
    {
        $validated = $request->validate([
            'year' => 'required|string|max:20',
            'badge' => 'required|string|max:100',
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'sort_order' => 'nullable|integer',
            'image' => 'nullable|image|mimes:png,jpg,jpeg,webp|max:5120',
        ]);

        if ($request->hasFile('image')) {
            if ($journey->image) {
                $oldPath = preg_replace('#^/storage/#', '', $journey->image);
                Storage::disk('public')->delete($oldPath);
            }
            $validated['image'] = $request->file('image')->store('journeys', 'public');
        }

        $journey->update($validated);
        return response()->json(['data' => $this->formatJourney($journey)]);
    }

    public function destroy(Journey $journey)
    {
        if ($journey->image) {
            $oldPath = preg_replace('#^/storage/#', '', $journey->image);
            Storage::disk('public')->delete($oldPath);
        }
        $journey->delete();
        return response()->json(['message' => 'Data perjalanan dihapus']);
    }
}