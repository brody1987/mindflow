import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { MessagesService } from './messages.service.js';
import { SendMessageDto, PinMessageDto } from './messages.dto.js';
import {
  CurrentUser,
  OrganizationId,
} from '../../common/decorators/roles.decorator.js';

@ApiTags('Messages')
@ApiBearerAuth()
@Controller('api/v1/threads')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Get()
  @ApiOperation({ summary: 'List threads for user' })
  @ApiResponse({ status: 200, description: 'List of threads' })
  async listThreads(@OrganizationId() orgId: string) {
    return this.messagesService.listThreads(orgId);
  }

  @Get(':id/messages')
  @ApiOperation({ summary: 'Get messages in thread' })
  @ApiResponse({ status: 200, description: 'Messages in thread' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'cursor', required: false })
  async getMessages(
    @Param('id') id: string,
    @Query('limit') limit?: string,
    @Query('cursor') cursor?: string,
  ) {
    return this.messagesService.getMessages(
      id,
      limit ? parseInt(limit, 10) : undefined,
      cursor,
    );
  }

  @Post(':id/messages')
  @ApiOperation({ summary: 'Send message in thread' })
  @ApiResponse({ status: 201, description: 'Message sent' })
  async sendMessage(
    @Param('id') id: string,
    @CurrentUser() user: { id: string },
    @Body() dto: SendMessageDto,
  ) {
    return this.messagesService.sendMessage(id, user.id, dto);
  }

  @Post(':id/messages/:msgId/pin')
  @ApiOperation({ summary: 'Pin message as decision' })
  @ApiResponse({ status: 201, description: 'Message pinned' })
  async pinMessage(
    @Param('id') id: string,
    @Param('msgId') msgId: string,
    @CurrentUser() user: { id: string },
    @Body() dto: PinMessageDto,
  ) {
    return this.messagesService.pinMessage(id, msgId, user.id, dto);
  }

  @Patch(':id/messages/:msgId/read')
  @ApiOperation({ summary: 'Mark message as read' })
  @ApiResponse({ status: 200, description: 'Message marked as read' })
  async markAsRead(
    @Param('id') id: string,
    @Param('msgId') msgId: string,
    @CurrentUser() user: { id: string },
  ) {
    return this.messagesService.markAsRead(id, msgId, user.id);
  }
}
