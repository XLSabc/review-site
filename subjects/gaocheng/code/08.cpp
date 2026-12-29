// 08　strcmp 相等时为什么进 else
#include <iostream>
#include <cstring>
#include <cmath>
using namespace std;
int main(){
    char s[80];
    while(cin.getline(s,80)){
        if(strcmp(s,"pass")!=0){
            cout<<"Invalid password."<<endl;
        }else{
            cout<<"pass"<<endl;
            break;
        }
    }
    return 0;
}
