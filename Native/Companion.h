#import <QuartzCore/QuartzCore.h>
#import "DajuBubble.h"

@interface Companion : NSImageView
@property(copy) void (^openHall)(void);
@property NSPoint start, origin;
@property BOOL dragged;
@property CAShapeLayer *glint;
@property NSImage *rest,*blink,*paw;
@property NSPanel *speech;
@property NSTimer *poseTimer,*bubbleTimer;
@property double nextBlink;
@end

@implementation Companion
-(instancetype)initWithFrame:(NSRect)rect{
 if(!(self=[super initWithFrame:rect]))return nil;
 self.image=[[NSImage alloc]initWithContentsOfURL:[NSBundle.mainBundle URLForResource:@"xiaoyan" withExtension:@"png"]];
 _rest=self.image;
 NSImage *poses=[[NSImage alloc]initWithContentsOfURL:[NSBundle.mainBundle URLForResource:@"daju-poses" withExtension:@"png"]];
 for(int i=0;i<2;i++){
  NSRect src=NSMakeRect(poses.size.width*i/2,0,poses.size.width/2,poses.size.height);
  NSImage *pose=[NSImage imageWithSize:rect.size flipped:NO drawingHandler:^BOOL(NSRect dest){
   [poses drawInRect:dest fromRect:src operation:NSCompositingOperationSourceOver fraction:1];
   return YES;
  }];
  if(i)_paw=pose;else _blink=pose;
 }
 _speech=[[NSPanel alloc]initWithContentRect:NSMakeRect(0,0,241,110) styleMask:NSWindowStyleMaskBorderless|NSWindowStyleMaskNonactivatingPanel backing:NSBackingStoreBuffered defer:NO];
 _speech.opaque=NO;_speech.backgroundColor=NSColor.clearColor;_speech.hasShadow=YES;
 _speech.ignoresMouseEvents=YES;_speech.hidesOnDeactivate=NO;_speech.level=NSFloatingWindowLevel;
 _speech.collectionBehavior=NSWindowCollectionBehaviorCanJoinAllSpaces|NSWindowCollectionBehaviorFullScreenAuxiliary|NSWindowCollectionBehaviorIgnoresCycle;
 _speech.title=@"大橘的话";_speech.contentView=[[DajuBubble alloc]initWithFrame:_speech.contentView.bounds];
 _nextBlink=NSProcessInfo.processInfo.systemUptime+6;
 self.imageScaling=NSImageScaleProportionallyUpOrDown;
 self.toolTip=@"大橘 · 单击打开文华殿，右键聊一聊，拖动换位置";
 [self setAccessibilityElement:YES];[self setAccessibilityRole:NSAccessibilityButtonRole];[self setAccessibilityLabel:@"大橘，打开文华殿"];
 self.wantsLayer=YES;
 _glint=CAShapeLayer.layer;
 CGMutablePathRef star=CGPathCreateMutable();
 CGPathMoveToPoint(star,NULL,0,8);
 CGPathAddQuadCurveToPoint(star,NULL,1,1,6,0);
 CGPathAddQuadCurveToPoint(star,NULL,1,-1,0,-8);
 CGPathAddQuadCurveToPoint(star,NULL,-1,-1,-6,0);
 CGPathAddQuadCurveToPoint(star,NULL,-1,1,0,8);
 _glint.path=star;CGPathRelease(star);
 _glint.fillColor=NSColor.whiteColor.CGColor;_glint.opacity=0;
 _glint.position=CGPointMake(rect.size.width*.575,rect.size.height*(self.isFlipped?.693:.307));
 [self.layer addSublayer:_glint];
 return self;
}
-(void)pose:(NSImage*)frame seconds:(double)seconds{
 if(NSWorkspace.sharedWorkspace.accessibilityDisplayShouldReduceMotion)return;
 [_poseTimer invalidate];self.image=frame;
 __weak Companion *cat=self;
 _poseTimer=[NSTimer scheduledTimerWithTimeInterval:seconds repeats:NO block:^(NSTimer*t){cat.image=cat.rest;}];
}
-(void)animate{
 double t=NSProcessInfo.processInfo.systemUptime;
 if(t<_nextBlink||_poseTimer.valid||self.dragged)return;
 _nextBlink=t+10+arc4random_uniform(10);
 [self pose:_blink seconds:.36];
}
-(void)dismiss{
 [_bubbleTimer invalidate];[_speech orderOut:nil];
}
-(void)say:(NSString*)text wave:(BOOL)wave{
 [self say:text wave:wave duration:MIN(18,6+text.length*.15)];
}
-(void)say:(NSString*)text wave:(BOOL)wave duration:(NSTimeInterval)seconds{
 if(!self.window.visible||!text.length)return;
 [self dismiss];
 [self pose:wave?_paw:_blink seconds:wave?1.9:1.15];
 [(DajuBubble*)_speech.contentView present:text near:self.window];
 __weak Companion *cat=self;
 _bubbleTimer=[NSTimer scheduledTimerWithTimeInterval:seconds repeats:NO block:^(NSTimer*t){[cat dismiss];}];
}
-(void)study:(BOOL)active{
 if(!active||NSWorkspace.sharedWorkspace.accessibilityDisplayShouldReduceMotion){[_glint removeAnimationForKey:@"study"];return;}
 if([_glint animationForKey:@"study"])return;
 CAKeyframeAnimation *a=[CAKeyframeAnimation animationWithKeyPath:@"opacity"];
 a.values=@[@0,@1,@0,@0];a.keyTimes=@[@0,@.04,@.11,@1];a.duration=9;a.repeatCount=HUGE_VALF;
 [_glint addAnimation:a forKey:@"study"];
}
-(BOOL)acceptsFirstMouse:(NSEvent*)e{return YES;}
-(BOOL)accessibilityPerformPress{self.openHall();return YES;}
-(void)rightMouseDown:(NSEvent*)e{[self dismiss];[NSMenu popUpContextMenu:self.menu withEvent:e forView:self];}
-(void)mouseDown:(NSEvent*)e{[self dismiss];self.start=[self.window convertPointToScreen:e.locationInWindow];self.origin=self.window.frame.origin;self.dragged=NO;}
-(void)mouseDragged:(NSEvent*)e{
 NSPoint p=[self.window convertPointToScreen:e.locationInWindow];CGFloat x=p.x-self.start.x,y=p.y-self.start.y;
 if(!self.dragged&&hypot(x,y)<4)return;
 self.dragged=YES;[self.window setFrameOrigin:NSMakePoint(self.origin.x+x,self.origin.y+y)];
}
-(void)place{
 NSWindow *w=self.window;NSRect area=(w.screen?:NSScreen.mainScreen).visibleFrame;
 NSPoint p=w.frame.origin;
 p.x=MAX(NSMinX(area),MIN(p.x,NSMaxX(area)-NSWidth(w.frame)));
 p.y=MAX(NSMinY(area),MIN(p.y,NSMaxY(area)-NSHeight(w.frame)));
 [w setFrameOrigin:p];
}
-(void)mouseUp:(NSEvent*)e{
 if(!self.dragged)[self mouseDragged:e];
 if(!self.dragged){self.openHall();return;}
 self.dragged=NO;[self place];
 [NSUserDefaults.standardUserDefaults setObject:NSStringFromPoint(self.window.frame.origin) forKey:@"PetOrigin"];
}
@end
