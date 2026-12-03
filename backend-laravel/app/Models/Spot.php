<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Spot extends Model
{
    protected $fillable = [
        'name',
        'address',
        'hours',
        'open_days',
        'is_open',
        'notes',
        'phone',
        'maps_url',
        'latitude',
        'longitude',
    ];

    protected $casts = [
        'is_open' => 'boolean',
    ];
}