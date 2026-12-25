#import <Cocoa/Cocoa.h>
#import <WebKit/WebKit.h>
#import "Companion.h"
#import "DajuWords.h"
@interface Hall:NSObject <NSApplicationDelegate,WKScriptMessageHandler,WKNavigationDelegate,NSWindowDelegate>
@property NSWindow *win;
@property NSPanel *petPanel;
@property Companion *cat;
@property NSDictionary *studyWords;
@property WKWebView *web;
@property NSStatusItem *status;
@property NSTask *worker;
@property NSPipe *input;
@property NSDictionary *state;
@property NSMutableArray *waiting;
@property double last;
@property BOOL ready;
@property NSUInteger comfortIndex,memoryIndex;
@end
@implementation Hall
-(void)setupPet{
 NSURL *file=[NSBundle.mainBundle URLForResource:@"DajuLines" withExtension:@"json"];
 if(file)self.studyWords=[NSJSONSerialization JSONObjectWithData:[NSData dataWithContentsOfURL:file] options:0 error:nil];
 NSRect f=NSScreen.mainScreen.visibleFrame;
 NSPoint p=NSMakePoint(NSMaxX(f)-164,NSMinY(f)+20);
 NSString *saved=[NSUserDefaults.standardUserDefaults stringForKey:@"PetOrigin"];
 if(saved)p=NSPointFromString(saved);
 NSPanel *panel=[[NSPanel alloc]initWithContentRect:NSMakeRect(p.x,p.y,140,140) styleMask:NSWindowStyleMaskBorderless|NSWindowStyleMaskNonactivatingPanel backing:NSBackingStoreBuffered defer:NO];
 self.petPanel=panel;panel.title=@"大橘 · 桌面伴读";panel.opaque=NO;panel.backgroundColor=NSColor.clearColor;panel.hasShadow=NO;
 panel.level=NSFloatingWindowLevel;panel.hidesOnDeactivate=NO;panel.becomesKeyOnlyIfNeeded=YES;
 panel.collectionBehavior=NSWindowCollectionBehaviorCanJoinAllSpaces|NSWindowCollectionBehaviorFullScreenAuxiliary|NSWindowCollectionBehaviorIgnoresCycle;
 self.cat=[[Companion alloc]initWithFrame:panel.contentView.bounds];panel.contentView=self.cat;
 __weak Hall *owner=self;
 self.cat.openHall=^{[owner show];};
 self.cat.menu=NSMenu.new;
 for(NSString *name in @[@"摸摸大橘",@"我有点卡住了",@"回看一条研究题记"]){
  NSMenuItem *i=[self.cat.menu addItemWithTitle:name action:@selector(talk:) keyEquivalent:@""];
  i.target=self;i.tag=self.cat.menu.numberOfItems-1;
 }
 [self syncPet];
}
-(void)talk:(NSMenuItem*)i{
 if(i.tag==0){[self.cat say:@"蹭蹭你的手。我在这儿呢。" wave:YES];return;}
 if(i.tag==2){[self.cat say:DajuMemory(self.state,self.memoryIndex++) wave:NO];return;}
 NSArray *lines=@[@"先把爪子从键盘上放下来，跟我一起歇一口气吧。",@"一下子冒出这么多问号，确实会累。不用今天全解开。",@"一段论证需要重写，也不等于你做不好研究。",@"想继续的话，先挑一个最小的疑问。剩下的可以留在书签里。"];
 [self.cat say:lines[self.comfortIndex++%lines.count] wave:NO];
}
-(void)syncPet{
 BOOL hidden=[NSUserDefaults.standardUserDefaults boolForKey:@"PetHidden"];
 if(hidden){[self.cat dismiss];[self.petPanel orderOut:nil];}else{[self.cat place];[self.petPanel orderFrontRegardless];}
 [self.cat study:!hidden&&self.running!=nil];
 if(self.ready)[self.web evaluateJavaScript:hidden?@"petLabel('显示大橘')":@"petLabel('隐藏大橘')" completionHandler:nil];
}
-(void)applicationDidChangeScreenParameters:(NSNotification*)n{[self.cat dismiss];[self.cat place];}
-(void)applicationDidBecomeActive:(NSNotification*)n{[self send:@{@"cmd":@"visit"}];}
-(void)dayChanged:(NSNotification*)n{if(NSApp.active&&self.win.visible)[self send:@{@"cmd":@"visit"}];}
-(void)show{[NSApp unhide:nil];[NSApp activateIgnoringOtherApps:YES];if(self.win.miniaturized)[self.win deminiaturize:nil];[self.win makeKeyAndOrderFront:nil];}
-(BOOL)applicationShouldHandleReopen:(NSApplication*)app hasVisibleWindows:(BOOL)visible{[self show];return YES;}
-(void)send:(NSDictionary*)d{
 if(!self.worker.running)return;
 NSMutableData *data=[[NSJSONSerialization dataWithJSONObject:d options:0 error:nil]mutableCopy];
 [data appendBytes:"\n" length:1];[self.input.fileHandleForWriting writeData:data];
}
-(void)webView:(WKWebView*)v decidePolicyForNavigationAction:(WKNavigationAction*)action decisionHandler:(void (^)(WKNavigationActionPolicy))done{
 NSURL *url=action.request.URL;
 if(action.navigationType==WKNavigationTypeLinkActivated && [url.scheme isEqual:@"https"] && [@[@"www.metmuseum.org",@"www.dpm.org.cn",@"intl.dpm.org.cn",@"www.chnmuseum.cn",@"www.chnmus.net",@"www.shanghaimuseum.net",@"hzdaily.hangzhou.com.cn"] containsObject:url.host])
  [NSWorkspace.sharedWorkspace openURL:url];
 done(action.request.URL.isFileURL?WKNavigationActionPolicyAllow:WKNavigationActionPolicyCancel);
}
-(void)userContentController:(WKUserContentController*)controller didReceiveScriptMessage:(WKScriptMessage*)msg{
 if(!msg.frameInfo.mainFrame||![msg.body isKindOfClass:NSDictionary.class])return;
 NSDictionary *d=msg.body;
 if([d[@"cmd"] isEqual:@"ready"]){self.ready=YES;[self syncPet];for(NSString *s in self.waiting)[self.js evaluateJavaScript:s completionHandler:nil];[self.waiting removeAllObjects];[self send:@{@"cmd":@"refresh"}];}
 else if([d[@"cmd"] isEqual:@"copyLink"]){
  NSString *link=[NSBundle.mainBundle URLForAuxiliaryExecutable:@"WenhuaLink"].path;
  if(!link || [link containsString:@"/AppTranslocation/"]){
   [self.web evaluateJavaScript:@"toast('请先将文华殿移到「应用程序」，再重新打开。')" completionHandler:nil];return;
  }
  NSPasteboard *pb=NSPasteboard.generalPasteboard;
  [pb clearContents];
  BOOL ok=[pb setString:link forType:NSPasteboardTypeString];
  [self.web evaluateJavaScript:ok?@"toast('已复制。粘贴到 ChatGPT 的 Command 栏，参数留空。')":@"toast('复制失败，请重试。')" completionHandler:nil];
 }
 else if([d[@"cmd"] isEqual:@"pet"]){
  NSUserDefaults *prefs=NSUserDefaults.standardUserDefaults;
  [prefs setBool:![prefs boolForKey:@"PetHidden"] forKey:@"PetHidden"];[self syncPet];
  if(![self.state[@"quiet"] boolValue])[self.cat say:@"喵，我回来啦。书桌边给我留一点点位置就好。" wave:YES];
 }
 else if([d[@"cmd"] isEqual:@"files"])[NSWorkspace.sharedWorkspace openURL:[NSURL fileURLWithPath:[@"~/Library/Application Support/文华殿/备份" stringByExpandingTildeInPath]]];
 else if([d[@"cmd"] isEqual:@"import"]){
  NSOpenPanel *op=NSOpenPanel.openPanel;op.allowedFileTypes=@[@"sqlite"];
  if([op runModal]==NSModalResponseOK){
   NSString *p=[@"~/Library/Application Support/文华殿/备份" stringByExpandingTildeInPath];NSString *name=[NSString stringWithFormat:@"导入-%@.sqlite",NSUUID.UUID.UUIDString];
   if([NSFileManager.defaultManager copyItemAtPath:op.URL.path toPath:[p stringByAppendingPathComponent:name] error:nil])[self send:@{@"cmd":@"preview",@"name":name}];
  }
 }else [self send:d];
}
-(WKWebView*)js{return self.web;}
-(void)webViewWebContentProcessDidTerminate:(WKWebView*)v{self.ready=NO;[v reload];}
-(void)handle:(NSData*)data{
 NSDictionary *d=[NSJSONSerialization JSONObjectWithData:data options:0 error:nil];if(!d)return;
 if(d[@"duplicate"]){[NSApp terminate:nil];return;}
 if(d[@"state"]){
  NSString *line=DajuEvent(self.state,d[@"state"],[d[@"idle_pause"] boolValue]);
  if([d[@"state"][@"quiet"] boolValue]&&![self.state[@"quiet"] boolValue])[self.cat dismiss];
  if([d[@"study_word"] boolValue]&&self.petPanel.visible&&!self.cat.dragged&&
     ![d[@"state"][@"quiet"] boolValue]&&[d[@"state"][@"running"] isKindOfClass:NSDictionary.class]){
   [self.cat say:DajuNextWord(self.studyWords,NSUserDefaults.standardUserDefaults) wave:NO duration:15];
  }else if(line)[self.cat say:line wave:!self.state||[d[@"state"][@"running"] isKindOfClass:NSDictionary.class]||[d[@"reward"] count]>0];
  self.state=d[@"state"];[self.cat study:self.petPanel.visible&&self.running!=nil];self.last=NSProcessInfo.processInfo.systemUptime;[self update];}
 if(d[@"review"]||d[@"growth"]||d[@"error"]||d[@"fault"])[self show];
 NSString *cmd=[NSString stringWithFormat:@"receive(%@)",[[NSString alloc]initWithData:data encoding:NSUTF8StringEncoding]];
 if(self.ready)[self.web evaluateJavaScript:cmd completionHandler:nil];else [self.waiting addObject:cmd];
}
-(NSDictionary*)running{return [self.state[@"running"] isKindOfClass:NSDictionary.class]?self.state[@"running"]:nil;}
-(void)update{
 NSDictionary *r=[self running];int t=[r[@"elapsed"] intValue]+(int)(NSProcessInfo.processInfo.systemUptime-self.last);
 self.status.button.title=r?[NSString stringWithFormat:@" 书 %02d:%02d",t/60,t%60]:@" 文华殿";
}
-(void)menuAction:(NSMenuItem*)i{
 NSString *k=i.representedObject;
 if([k isEqual:@"open"]){[self show];return;}
 if([k isEqual:@"quit"]){[NSApp terminate:nil];return;}
 if([k isEqual:@"finish"]){[self show];[self.web evaluateJavaScript:@"endSession()" completionHandler:nil];return;}
 if(!self.state)return;
 NSDictionary *a=[k isEqual:@"pause"]?@{@"action":@"pause",@"span_id":[self running][@"id"]?:@""}:@{@"action":@"start",@"activity":k};
 [self send:@{@"cmd":@"apply",@"request":@{@"project_id":self.state[@"project_id"],@"op":NSUUID.UUID.UUIDString,@"expected_rev":self.state[@"rev"],@"actions":@[a]}}];
}
-(void)menuWillOpen:(NSMenu*)menu{
 [menu removeAllItems];
 NSArray *rows=self.running?@[@"打开文华殿|open",@"暂停并保留|pause",@"收工结算|finish"]:@[@"打开文华殿|open",@"阅读|read",@"听辨|listen",@"思考|think",@"写作|write",@"核查|check",@"讨论|discuss"];
 for(NSString *r in [rows arrayByAddingObject:@"退出文华殿|quit"]){
  NSArray *p=[r componentsSeparatedByString:@"|"];if([p.lastObject isEqual:@"quit"])[menu addItem:NSMenuItem.separatorItem];
  NSMenuItem *i=[menu addItemWithTitle:p[0] action:@selector(menuAction:) keyEquivalent:@""];i.target=self;i.representedObject=p.lastObject;
 }
}
-(void)sleep:(NSNotification*)n{[self.cat dismiss];[self send:@{@"cmd":@"sleep"}];}
-(void)applicationWillTerminate:(NSNotification*)n{
 if(self.worker.running){[self send:@{@"cmd":@"quit"}];[self.input.fileHandleForWriting closeFile];[self.worker waitUntilExit];}
}
-(void)applicationDidFinishLaunching:(NSNotification*)notification{
 self.waiting=NSMutableArray.array;
 self.win=[[NSWindow alloc]initWithContentRect:NSMakeRect(0,0,1130,770) styleMask:NSWindowStyleMaskTitled|NSWindowStyleMaskClosable|NSWindowStyleMaskResizable|NSWindowStyleMaskMiniaturizable backing:NSBackingStoreBuffered defer:NO];
 self.win.title=@"文华殿";self.win.releasedWhenClosed=NO;self.win.minSize=NSMakeSize(840,610);
 NSRect f=NSScreen.mainScreen.visibleFrame;[self.win setContentSize:NSMakeSize(MIN(f.size.width-28,1130),MIN(f.size.height-58,770))];[self.win center];
 NSMenu *bar=NSMenu.new; NSMenuItem *main=[bar addItemWithTitle:@"文华殿" action:nil keyEquivalent:@""];
 main.submenu=NSMenu.new;[main.submenu addItemWithTitle:@"隐藏" action:@selector(hide:) keyEquivalent:@"h"];[main.submenu addItemWithTitle:@"关闭窗口" action:@selector(performClose:) keyEquivalent:@"w"];[main.submenu addItemWithTitle:@"退出文华殿" action:@selector(terminate:) keyEquivalent:@"q"];
 NSMenuItem *edit=[bar addItemWithTitle:@"编辑" action:nil keyEquivalent:@""];edit.submenu=[[NSMenu alloc]initWithTitle:@"编辑"];
 for(NSArray *a in @[@[@"撤销",@"undo:",@"z"],@[@"剪切",@"cut:",@"x"],@[@"复制",@"copy:",@"c"],@[@"粘贴",@"paste:",@"v"],@[@"全选",@"selectAll:",@"a"]])[edit.submenu addItemWithTitle:a[0] action:NSSelectorFromString(a[1]) keyEquivalent:a[2]];
 NSApp.mainMenu=bar;[self setupPet];
 self.status=[NSStatusBar.systemStatusBar statusItemWithLength:NSVariableStatusItemLength];self.status.menu=NSMenu.new;self.status.menu.delegate=(id)self;
 [NSTimer scheduledTimerWithTimeInterval:1 repeats:YES block:^(NSTimer*t){[self update];if(self.petPanel.visible)[self.cat animate];}];
 WKWebViewConfiguration *config=WKWebViewConfiguration.new;[config.userContentController addScriptMessageHandler:self name:@"hall"];
 self.web=[[WKWebView alloc]initWithFrame:self.win.contentView.bounds configuration:config];self.web.navigationDelegate=self;self.win.contentView=self.web;
 NSURL *res=NSBundle.mainBundle.resourceURL;[self.web loadFileURL:[res URLByAppendingPathComponent:@"index.html"] allowingReadAccessToURL:res];
 [self.win makeKeyAndOrderFront:nil];
 [NSWorkspace.sharedWorkspace.notificationCenter addObserver:self selector:@selector(sleep:) name:NSWorkspaceWillSleepNotification object:nil];
 [NSNotificationCenter.defaultCenter addObserver:self selector:@selector(dayChanged:) name:NSCalendarDayChangedNotification object:nil];
 self.input=NSPipe.pipe;NSPipe *out=NSPipe.pipe;self.worker=NSTask.new;
 self.worker.executableURL=[NSBundle.mainBundle URLForAuxiliaryExecutable:@"WenhuaLink"];
 self.worker.arguments=@[@"--service"];
 self.worker.standardInput=self.input;self.worker.standardOutput=out;
 NSError *error=nil;if(![self.worker launchAndReturnError:&error]){[NSApp presentError:error];return;}
 dispatch_async(dispatch_get_global_queue(0,0),^{
  NSMutableData *buf=NSMutableData.data;NSData *sep=[@"\n" dataUsingEncoding:NSUTF8StringEncoding];
  while(YES){@autoreleasepool{NSData *d=out.fileHandleForReading.availableData;if(!d.length)break;[buf appendData:d];
   while(YES){NSRange r=[buf rangeOfData:sep options:0 range:NSMakeRange(0,buf.length)];if(r.location==NSNotFound)break;
    NSData *line=[buf subdataWithRange:NSMakeRange(0,r.location)];[buf replaceBytesInRange:NSMakeRange(0,r.location+1) withBytes:NULL length:0];
    dispatch_async(dispatch_get_main_queue(),^{[self handle:line];});}
  }}
  dispatch_async(dispatch_get_main_queue(),^{[self.web evaluateJavaScript:@"receive({fault:'存档服务已停止，请退出并重新打开文华殿。',backups:[]})" completionHandler:nil];});
 });
}
@end
int main(int argc,char**argv){@autoreleasepool{NSApplication *app=NSApplication.sharedApplication;Hall*h=Hall.new;app.delegate=h;[app setActivationPolicy:NSApplicationActivationPolicyRegular];[app run];}return 0;}
