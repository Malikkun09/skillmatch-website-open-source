<?php

namespace App\Enums;

enum PortfolioItemType: string
{
    case Project = 'project';
    case Certificate = 'certificate';
    case Experience = 'experience';
}
