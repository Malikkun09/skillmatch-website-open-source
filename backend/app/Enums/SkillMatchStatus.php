<?php

namespace App\Enums;

enum SkillMatchStatus: string
{
    case Met = 'met';
    case Partial = 'partial';
    case Gap = 'gap';
}
