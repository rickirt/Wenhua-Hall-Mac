// The separate, click-through window keeps the area around the cat usable.
@interface DajuBubble : NSView
@property BOOL right;
@property NSTextField *line;
@end
@implementation DajuBubble
-(instancetype)initWithFrame:(NSRect)frame{
 if(!(self=[super initWithFrame:frame]))return nil;
 _line=[NSTextField wrappingLabelWithString:@""];
 _line.font=[NSFont systemFontOfSize:14 weight:NSFontWeightRegular];
 _line.textColor=[NSColor colorWithSRGBRed:.28 green:.16 blue:.10 alpha:1];
 _line.preferredMaxLayoutWidth=193;
 [self addSubview:_line];
 return self;
}
-(void)drawRect:(NSRect)dirty{
 [NSColor.clearColor setFill];NSRectFillUsingOperation(dirty,NSCompositingOperationCopy);
 CGFloat w=NSWidth(self.bounds),h=NSHeight(self.bounds);
 CGFloat x=_right?w-14:14,d=_right?1:-1;
 NSBezierPath *p=[NSBezierPath bezierPathWithRoundedRect:NSMakeRect(_right?4:14,4,w-18,h-8) xRadius:17 yRadius:17];
 NSBezierPath *tip=NSBezierPath.bezierPath;
 [tip moveToPoint:NSMakePoint(x-d*2,21)];[tip lineToPoint:NSMakePoint(x+d*11,17)];[tip lineToPoint:NSMakePoint(x-d*2,34)];[tip closePath];
 [[NSColor colorWithSRGBRed:.83 green:.60 blue:.34 alpha:1]setStroke];
 [[NSColor colorWithSRGBRed:1 green:.973 blue:.90 alpha:1]setFill];
 [p stroke];[tip stroke];[p fill];[tip fill];
 CGFloat px=_right?19:29;
 [[NSColor colorWithSRGBRed:.70 green:.22 blue:.10 alpha:1]setFill];
 [[NSBezierPath bezierPathWithOvalInRect:NSMakeRect(px,h-24,9,6)]fill];
 for(int i=0;i<3;i++)[[NSBezierPath bezierPathWithOvalInRect:NSMakeRect(px-1+i*4,h-18+(i==1?2:0),3,4)]fill];
 [@"大橘" drawAtPoint:NSMakePoint(px+15,h-27) withAttributes:@{NSFontAttributeName:[NSFont systemFontOfSize:12 weight:NSFontWeightSemibold],NSForegroundColorAttributeName:[NSColor colorWithSRGBRed:.62 green:.20 blue:.09 alpha:1]}];
}
-(void)present:(NSString*)text near:(NSWindow*)cat{
 _line.stringValue=text;
 CGFloat h=ceil([_line.cell cellSizeForBounds:NSMakeRect(0,0,193,1000)].height)+49,w=241;
 NSRect f=cat.frame,a=(cat.screen?:NSScreen.mainScreen).visibleFrame;
 _right=NSMinX(f)-NSMinX(a)>=w-12;
 CGFloat x=_right?NSMinX(f)-w+24:NSMaxX(f)-32;
 CGFloat y=MIN(NSMaxY(a)-h,NSMidY(f)+9);
 [self.window setFrame:NSMakeRect(x,y,w,h) display:NO];
 _line.frame=NSMakeRect(_right?19:29,15,193,h-47);
 self.needsDisplay=YES;
 [self.window orderFrontRegardless];
}
@end
