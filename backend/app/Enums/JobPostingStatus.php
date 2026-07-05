<?php

namespace App\Enums;

enum JobPostingStatus: string
{
    case Draft = 'draft';
    case Active = 'active';
    case Closed = 'closed';
}
