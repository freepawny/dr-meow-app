<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Branch extends Model
{
    protected $primaryKey = 'branch_id';

    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = [
        'branch_id',
        'name',
        'code',
        'address',
        'whatsapp_number',
        'open_time',
        'close_time',
        'weekday_quota',
        'weekend_quota',
        'closed_days_grooming',
        'is_active',
    ];

    protected $casts = [
        'weekday_quota' => 'integer',
        'weekend_quota' => 'integer',
        'closed_days_grooming' => 'array',
        'is_active' => 'boolean',
    ];

    public function reservations(): HasMany
    {
        return $this->hasMany(Reservation::class, 'branch_id', 'branch_id');
    }
}
