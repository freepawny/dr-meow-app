# Blueprint: Model & Migration (`app/Models/` & `database/migrations/`)

> **Aturan Kunci:** Selalu tentukan `$fillable` (anti *mass-assignment*), `$casts`, serta return type relasi (`BelongsTo`/`HasMany`). Untuk model autentikasi JWT, implementasikan `JWTSubject` dan sembunyikan atribut rahasia dengan `#[Hidden]`.

### 1. Eloquent Domain Model (`app/Models/Entity.php`)

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Entity extends Model
{
    protected $primaryKey = 'entity_id';

    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = [
        'entity_id',
        'parent_id',
        'name',
        'amount',
        'metadata',
        'is_active',
    ];

    protected $casts = [
        'amount' => 'integer',
        'metadata' => 'array',
        'is_active' => 'boolean',
    ];

    public function parent(): BelongsTo
    {
        return $this->belongsTo(ParentModel::class, 'parent_id', 'parent_id');
    }

    public function children(): HasMany
    {
        return $this->hasMany(ChildModel::class, 'entity_id', 'entity_id');
    }
}
```

### 2. Authenticatable Model dengan JWT (`app/Models/User.php`)

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Foundation\Auth\User as Authenticatable;
use PHPOpenSourceSaver\JWTAuth\Contracts\JWTSubject;

#[Fillable(['name', 'email', 'password'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable implements JWTSubject
{
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function getJWTIdentifier(): mixed
    {
        return $this->getKey();
    }

    public function getJWTCustomClaims(): array
    {
        return [];
    }
}
```

### 3. Reversible Migration (`database/migrations/`)

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('entities', function (Blueprint $table) {
            $table->string('entity_id')->primary();
            $table->string('parent_id');
            $table->string('name', 100);
            $table->integer('amount')->default(0);
            $table->json('metadata')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->foreign('parent_id')
                ->references('parent_id')
                ->on('parents')
                ->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('entities');
    }
};
```
