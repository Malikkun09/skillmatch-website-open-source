<?php

namespace App\Enums;

enum UserRole: string
{
    case Student = 'student';
    case Mentor = 'mentor';
    case SchoolAdmin = 'school_admin';
    case Company = 'company';
    case SuperAdmin = 'super_admin';

    public function label(): string
    {
        return match ($this) {
            self::Student => 'Student',
            self::Mentor => 'Mentor',
            self::SchoolAdmin => 'School Admin',
            self::Company => 'Company',
            self::SuperAdmin => 'Super Admin',
        };
    }
}
