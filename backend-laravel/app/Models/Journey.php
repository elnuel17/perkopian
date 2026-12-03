<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Journey extends Model
{
    protected $fillable = [
        'year',
        'badge',
        'title',
        'description',
        'image',
        'sort_order',
    ];
}