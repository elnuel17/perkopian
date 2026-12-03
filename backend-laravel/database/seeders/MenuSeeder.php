<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Menu;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class MenuSeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['name' => 'Signature Coffee', 'slug' => 'signature-coffee', 'sort_order' => 1],
            ['name' => 'Manual Brew', 'slug' => 'manual-brew', 'sort_order' => 2],
            ['name' => 'Non-Coffee & Snack', 'slug' => 'non-coffee-snack', 'sort_order' => 3],
        ];

        foreach ($categories as $cat) {
            Category::updateOrCreate(['slug' => $cat['slug']], $cat);
        }

        $sigId = Category::where('slug', 'signature-coffee')->value('id');
        $brewId = Category::where('slug', 'manual-brew')->value('id');
        $nonId = Category::where('slug', 'non-coffee-snack')->value('id');

        $menus = [
            [
                'category_id' => $sigId,
                'name' => 'Es Kopi Susu Gula Aren',
                'description' => 'Double shot espresso house blend dengan susu segar dan gula aren organik.',
                'price' => 18000,
                'is_featured' => true,
                'sort_order' => 1,
            ],
            [
                'category_id' => $sigId,
                'name' => 'Caramel Macchiato',
                'description' => 'Espresso dengan steamed milk lembut dan saus karamel racikan sendiri.',
                'price' => 24000,
                'is_featured' => true,
                'sort_order' => 2,
            ],
            [
                'category_id' => $brewId,
                'name' => 'V60 Toraja Sapan',
                'description' => 'Single origin Toraja Sapan seduh manual dengan aroma floral dan citrus.',
                'price' => 22000,
                'is_featured' => true,
                'sort_order' => 1,
            ],
            [
                'category_id' => $brewId,
                'name' => 'Japanese Iced Coffee',
                'description' => 'Seduhan filter langsung di atas es batu untuk rasa segar dan clean.',
                'price' => 23000,
                'is_featured' => false,
                'sort_order' => 2,
            ],
            [
                'category_id' => $nonId,
                'name' => 'Matcha Latte',
                'description' => 'Pure ceremonial matcha Jepang dipadukan dengan fresh milk dingin.',
                'price' => 22000,
                'is_featured' => true,
                'sort_order' => 1,
            ],
            [
                'category_id' => $nonId,
                'name' => 'Butter Croissant',
                'description' => 'Pastry renyah berlapis mentega Prancis, dipanggang hangat setiap pagi.',
                'price' => 16000,
                'is_featured' => false,
                'sort_order' => 2,
            ],
        ];

        foreach ($menus as $item) {
            Menu::updateOrCreate(
                ['slug' => Str::slug($item['name'])],
                array_merge($item, [
                    'slug' => Str::slug($item['name']),
                    'is_available' => true,
                ])
            );
        }
    }
}
