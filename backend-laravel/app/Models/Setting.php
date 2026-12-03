<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    protected $fillable = [
    'site_name',
    'logo_path',
    'hero_title',
    'hero_subtitle',
    'contact_title',
    'contact_whatsapp',
    'contact_instagram',
];
}