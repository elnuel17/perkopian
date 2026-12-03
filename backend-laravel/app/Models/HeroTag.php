<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class HeroTag extends Model
{
    protected $fillable = ['label', 'is_highlight', 'sort_order'];

    protected $casts = [
        'is_highlight' => 'boolean',
    ];
}