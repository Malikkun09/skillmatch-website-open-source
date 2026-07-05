<?php

namespace App\Enums;

enum JobPostingType: string
{
    case Internship = 'internship';
    case Job = 'job';
    case PartTime = 'part_time';
}
