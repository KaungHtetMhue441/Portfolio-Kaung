<?php

namespace App\Enums;

enum ResourceType: string
{
    case Pdf = 'pdf';
    case Zip = 'zip';
    case Attachment = 'attachment';
    case Link = 'link';
}
