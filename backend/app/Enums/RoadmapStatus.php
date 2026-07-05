<?php

namespace App\Enums;

enum RoadmapStatus: string
{
    case Active = 'active';
    case Completed = 'completed';
    case Abandoned = 'abandoned';
}
